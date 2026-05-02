import { createBrowserRouter } from "react-router";
import { RootLayout } from "./layouts/RootLayout";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { GameSelectionPage } from "./pages/GameSelectionPage";
import { MemoryGamePage } from "./pages/MemoryGamePage";
import { OddOneOutPage } from "./pages/OddOneOutPage";
import { SoundMatchPage } from "./pages/SoundMatchPage";
import { DashboardPage } from "./pages/DashboardPage";
import { RapidTapPage } from "./pages/RapidTapPage";
import { NumberSequencePage } from "./pages/NumberSequencePage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      { path: "games", Component: GameSelectionPage },
      { path: "games/memory", Component: MemoryGamePage },
      { path: "games/odd", Component: OddOneOutPage },
      { path: "games/sound", Component: SoundMatchPage },
      { path: "games/rapid-tap", Component: RapidTapPage },
      { path: "games/number-sequence", Component: NumberSequencePage },
      { path: "dashboard", Component: DashboardPage },
    ],
  },
]);
