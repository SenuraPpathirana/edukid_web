import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { TimerProvider } from "@/contexts/TimerContext";

// Pages
import AuthLanding from "./pages/AuthLanding";
import LanguageSelection from "./pages/LanguageSelection";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import EmailVerification from "./pages/EmailVerification";
import AccountRecovery from "./pages/AccountRecovery";
import VerifyRecoveryCode from "./pages/VerifyRecoveryCode";
import ResetPassword from "./pages/ResetPassword";
import KidProfiles from "./pages/KidProfiles";
import AddKidProfile from "./pages/AddKidProfile";
import EditKidProfile from "./pages/EditKidProfile";
import LearningMaterials from "./pages/LearningMaterials";
import MaterialViewer from "./pages/MaterialViewer";
import FunGames from "./pages/FunGames";
import GameViewer from "./pages/GameViewer";
import GameLaunch from "./pages/GameLaunch";
import QuizTime from "./pages/QuizTime";
import LearningProgress from "./pages/LearningProgress";
import ScreenTime from "./pages/ScreenTime";
import PremiumPlans from "./pages/PremiumPlans";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import ParentProfile from "./pages/ParentProfile";
import AdminTokenVerification from "./pages/AdminTokenVerification";
import AdminSignUp from "./pages/AdminSignUp";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from './pages/ManageUsers';
import CreateQuiz from './pages/CreateQuiz';
import QuizQuestions from './pages/QuizQuestions';
import AddGame from './pages/AddGame';
import MaterialsLibrary from './pages/MaterialsLibrary';
import GamesLibrary from './pages/GamesLibrary';
import QuizLibrary from './pages/QuizLibrary';
import UploadMaterial from './pages/UploadMaterial';
import EditMaterial from './pages/EditMaterial';
import EditGame from './pages/EditGame';
import EditQuiz from './pages/EditQuiz';
import GenerateReport from './pages/GenerateReport';
import AdminProfile from './pages/AdminProfile';
import Certificates from './pages/Certificates';
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <TimerProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="/auth" element={<AuthLanding />} />
          <Route path="/language" element={<LanguageSelection />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email" element={<EmailVerification />} />
          <Route path="/account-recovery" element={<AccountRecovery />} />
          <Route path="/verify-recovery-code" element={<VerifyRecoveryCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/kids" element={<KidProfiles />} />
          <Route path="/add-kid" element={<AddKidProfile />} />
          <Route path="/edit-kid/:id" element={<EditKidProfile />} />
          <Route path="/learning" element={<LearningMaterials />} />
          <Route path="/learning/material-viewer" element={<MaterialViewer />} />
          <Route path="/games" element={<FunGames />} />
          <Route path="/games/viewer" element={<GameViewer />} />
          <Route path="/game/:gameId" element={<GameLaunch />} />
          <Route path="/quiz-time" element={<QuizTime />} />
          <Route path="/quiz-time/:id" element={<QuizTime />} />
          <Route path="/quiz" element={<QuizTime />} />
          <Route path="/progress" element={<LearningProgress />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/screen-time" element={<ScreenTime />} />
          <Route path="/premium" element={<PremiumPlans />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/profile" element={<ParentProfile />} />
          <Route path="/admin-token" element={<AdminTokenVerification />} />
          <Route path="/admin-signup" element={<AdminSignUp />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/create-quiz" element={<CreateQuiz />} />
          <Route path="/admin/quiz/questions" element={<QuizQuestions />} />
          <Route path="/admin/add-game" element={<AddGame />} />
          <Route path="/admin/materials-library" element={<MaterialsLibrary />} />
          <Route path="/admin/games-library" element={<GamesLibrary />} />
          <Route path="/admin/quiz-library" element={<QuizLibrary />} />
          <Route path="/admin/upload-material" element={<UploadMaterial />} />
          <Route path="/admin/edit-material/:id" element={<EditMaterial />} />
          <Route path="/admin/edit-game/:id" element={<EditGame />} />
          <Route path="/admin/edit-quiz/:id" element={<EditQuiz />} />
          <Route path="/admin/generate-report" element={<GenerateReport />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </TimerProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

