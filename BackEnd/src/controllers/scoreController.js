const { pool } = require('../config/db');

// Maximum possible score per game (used for normalisation)
const GAME_MAX_SCORES = {
  'Memory Cards':           400,
  'Find the Odd One Out':   800,
  'Sound & Image Matching': 768,
  'Rapid Tap Target':       350,
  'Number Sequence':        480,
};

// Average session duration per game in seconds
const GAME_DURATIONS = {
  'Memory Cards':           120,
  'Find the Odd One Out':   80,
  'Sound & Image Matching': 96,
  'Rapid Tap Target':       45,
  'Number Sequence':        120,
};

// Computes a Focus Score (0-100) based on three cognitive metrics
// inspired by the Conners' Continuous Performance Test (CPT-3):
//   - Accuracy Rate:      how close the score is to the game maximum
//   - Speed Score:        points earned per second relative to expected peak
//   - Improvement Index:  this session vs the user's previous average
async function computeFocusScore(userId, gameName, newScore, duration) {
  const maxScore = GAME_MAX_SCORES[gameName] || 400;
  const maxDuration = GAME_DURATIONS[gameName] || 60;

  const accuracyRate = Math.min(100, Math.round((newScore / maxScore) * 100));

  const dur = duration || maxDuration;
  const pointsPerSecond = newScore / dur;
  const maxPointsPerSecond = maxScore / (maxDuration * 0.6);
  const speedScore = Math.min(100, Math.round((pointsPerSecond / maxPointsPerSecond) * 100));

  const [prevRows] = await pool.query(
    `SELECT AVG(score) as avg_score, COUNT(*) as count
     FROM sessions se
     JOIN games g ON g.id = se.game_id
     WHERE se.user_id = ? AND g.name = ?`,
    [userId, gameName]
  );

  let improvementScore = 50;
  if (prevRows[0].count > 0) {
    const prevAvg = parseFloat(prevRows[0].avg_score) || 1;
    improvementScore = Math.min(100, Math.max(0, Math.round((newScore / prevAvg) * 50)));
  }

  const focusScore = Math.round(
    accuracyRate * 0.40 +
    speedScore * 0.35 +
    improvementScore * 0.25
  );

  let level, levelEmoji, feedback, color;

  if (focusScore >= 85) {
    level = 'Exceptional';
    levelEmoji = '🌟';
    color = '#00F5D4';
    feedback = `Outstanding! Your attention control score of ${focusScore}/100 is in the top range. Your brain is demonstrating exceptional focus and impulse control, consistent with well-trained executive function.`;
  } else if (focusScore >= 70) {
    level = 'Strong';
    levelEmoji = '💪';
    color = '#9B5DE5';
    feedback = `Great performance! Focus score ${focusScore}/100 indicates above-average attention and processing speed. Your working memory and sustained focus are developing excellently.`;
  } else if (focusScore >= 50) {
    level = 'Developing';
    levelEmoji = '📈';
    color = '#FFE033';
    feedback = `Good effort! Focus score ${focusScore}/100 shows steady cognitive engagement. Consistent daily training at this level leads to measurable improvement in attention span within 2-3 weeks.`;
  } else {
    level = 'Building';
    levelEmoji = '🚀';
    color = '#FF6B35';
    feedback = `Keep going! Focus score ${focusScore}/100 — every session is building new neural pathways. Research shows ADHD brains respond strongly to repeated short training sessions. You're on the right track!`;
  }

  return {
    focusScore,
    level,
    levelEmoji,
    color,
    feedback,
    metrics: { accuracyRate, speedScore, improvementScore },
  };
}

// Accepts either a game name string or an integer game_id
const resolveGame = async (gameInput) => {
  if (Number.isInteger(Number(gameInput)) && !isNaN(Number(gameInput))) {
    const [rows] = await pool.query('SELECT id, name FROM games WHERE id = ?', [Number(gameInput)]);
    return rows[0] || null;
  }
  const [rows] = await pool.query('SELECT id, name FROM games WHERE name = ?', [gameInput]);
  return rows[0] || null;
};

const saveScore = async (req, res) => {
  const { game, game_id: rawGameId, score, duration_seconds } = req.body;
  const user_id = req.user.id;
  const gameInput = game || rawGameId;

  if (!gameInput || score === undefined) {
    return res.status(400).json({ message: 'game and score are required.' });
  }

  try {
    const gameRow = await resolveGame(gameInput);
    if (!gameRow) return res.status(404).json({ message: `Game "${gameInput}" not found.` });

    const { id: game_id, name: gameName } = gameRow;

    const focusData = await computeFocusScore(user_id, gameName, score, duration_seconds);

    await pool.query(
      'INSERT INTO sessions (user_id, game_id, score, duration_seconds) VALUES (?, ?, ?, ?)',
      [user_id, game_id, score, duration_seconds || null]
    );

    await pool.query(
      `INSERT INTO scores (user_id, game_id, total_score, best_score, sessions_played)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         total_score     = total_score + VALUES(total_score),
         best_score      = GREATEST(best_score, VALUES(best_score)),
         sessions_played = sessions_played + 1`,
      [user_id, game_id, score, score]
    );

    return res.status(200).json({ message: 'Score saved successfully.', focusData });
  } catch (error) {
    console.error('Save score error:', error);
    return res.status(500).json({ message: 'Server error.' });
  }
};

const getDashboard = async (req, res) => {
  const user_id = req.user.id;

  try {
    const [gameStats] = await pool.query(
      `SELECT
         g.id AS game_id,
         g.name AS game,
         g.engine,
         COALESCE(s.total_score, 0) AS total_score,
         COALESCE(s.best_score, 0) AS best_score,
         COALESCE(s.sessions_played, 0) AS sessions
       FROM games g
       LEFT JOIN scores s ON s.game_id = g.id AND s.user_id = ?
       ORDER BY g.id`,
      [user_id]
    );

    const [recentSessions] = await pool.query(
      `SELECT
         se.id,
         g.name AS game,
         g.engine,
         se.score,
         se.duration_seconds,
         DATE(se.played_at) AS date,
         se.played_at
       FROM sessions se
       JOIN games g ON g.id = se.game_id
       WHERE se.user_id = ?
       ORDER BY se.played_at DESC
       LIMIT 10`,
      [user_id]
    );

    const [overall] = await pool.query(
      `SELECT
         COUNT(*) AS total_sessions,
         COALESCE(SUM(score), 0) AS grand_total_score,
         COALESCE(MAX(score), 0) AS best_single_score
       FROM sessions WHERE user_id = ?`,
      [user_id]
    );

    let overallFocusScore = null;
    if (overall[0].total_sessions > 0) {
      const [focusRows] = await pool.query(
        `SELECT se.score, g.name
         FROM sessions se
         JOIN games g ON g.id = se.game_id
         WHERE se.user_id = ?
         ORDER BY se.played_at DESC LIMIT 10`,
        [user_id]
      );
      const scores = focusRows.map(r => {
        const max = GAME_MAX_SCORES[r.name] || 400;
        return Math.min(100, Math.round((r.score / max) * 100));
      });
      overallFocusScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }

    return res.status(200).json({
      gameStats,
      recentSessions,
      overall: { ...overall[0], overallFocusScore },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({ message: 'Server error.' });
  }
};

const getGameHistory = async (req, res) => {
  const user_id = req.user.id;
  const { game_id } = req.params;

  try {
    const gameRow = await resolveGame(game_id);
    if (!gameRow) return res.status(404).json({ message: 'Game not found.' });

    const [sessions] = await pool.query(
      `SELECT score, duration_seconds, DATE(played_at) AS date, played_at
       FROM sessions
       WHERE user_id = ? AND game_id = ?
       ORDER BY played_at DESC LIMIT 20`,
      [user_id, gameRow.id]
    );

    return res.status(200).json({ sessions });
  } catch (error) {
    console.error('Game history error:', error);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { saveScore, getDashboard, getGameHistory };
