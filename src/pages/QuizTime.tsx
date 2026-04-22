import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Loader2, PartyPopper, ArrowLeft, Trophy } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Answer {
  option_id: string;
  option_text: string;
  correct_option: boolean;
}

interface Question {
  question_id: string;
  question_text: string;
  answers: Answer[];
}

interface Quiz {
  quiz_id: string;
  title: string;
  subject: string;
  grade: string;
  access_type: string;
  questions: Question[];
}

interface QuizListItem {
  quiz_id: string;
  title: string;
  subject: string;
  grade: string;
  access_type: string;
  completion_status?: string | null;
  is_completed?: boolean;
}

const QuizTime: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [quizList, setQuizList] = useState<QuizListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isFreePlan = true;

  // Get kid_id from location state (passed from KidProfiles) with storage fallback
  const kidId =
    (location.state?.kid_id as string | undefined) ||
    sessionStorage.getItem('activeKidId') ||
    undefined;
  const kidGrade =
    (location.state?.kid_grade as string | undefined) ||
    sessionStorage.getItem('activeKidGrade') ||
    undefined;
  const kidMedium =
    (location.state?.kid_medium as string | undefined) ||
    sessionStorage.getItem('activeKidMedium') ||
    undefined;

  // Auto-redirect home when quiz result is shown (must be before any early returns)
  useEffect(() => {
    if (!showResult) return;
    const timer = setTimeout(() => {
      navigate('/kids');
    }, 2000);
    return () => clearTimeout(timer);
  }, [showResult]);

  useEffect(() => {
    if (location.state?.kid_id) {
      sessionStorage.setItem('activeKidId', location.state.kid_id as string);
    }
    if (location.state?.kid_grade) {
      sessionStorage.setItem('activeKidGrade', location.state.kid_grade as string);
    }
    if (location.state?.kid_medium) {
      sessionStorage.setItem('activeKidMedium', location.state.kid_medium as string);
    }

    if (id) {
      if (!kidId) {
        toast({
          title: 'Select a Child First',
          description: 'Please choose a kid profile before starting a quiz.',
          variant: 'destructive',
        });
        navigate('/kids');
        return;
      }

      startQuizSession(id);
      fetchQuizWithQuestions(id);
    } else {
      fetchQuizList();
    }
  }, [id, location.state]);

  const startQuizSession = async (quizId: string) => {
    if (!kidId) return;
    try {
      await api.post(`/quizzes/${quizId}/start`, {
        kid_id: kidId,
      });
    } catch (error: any) {
      console.error('❌ Failed to start quiz session:', error);
    }
  };

  const fetchQuizList = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (kidId) params.set('kid_id', kidId);
      if (kidGrade) params.set('grade', kidGrade);
      if (kidMedium) params.set('language', kidMedium);
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get<{ quizzes: QuizListItem[] }>(`/quizzes${query}`);
      setQuizList(response.quizzes || []);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Quizzes',
        description: error.message || 'Could not fetch quizzes',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuizWithQuestions = async (quizId: string) => {
    setIsLoading(true);
    try {
      const response = await api.get<{ quiz: Quiz }>(`/quizzes/${quizId}`);
      
      if (!response.quiz.questions || response.quiz.questions.length === 0) {
        toast({
          title: 'No Questions',
          description: 'This quiz has no questions yet',
          variant: 'destructive',
        });
        navigate('/quiz-time');
        return;
      }

      setQuiz(response.quiz);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Quiz',
        description: error.message || 'Could not fetch quiz',
        variant: 'destructive',
      });
      navigate('/quiz-time');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectQuiz = (quizId: string, accessType: string) => {
    if (accessType === 'Premium' && isFreePlan) {
      navigate('/premium');
      return;
    }

    if (!kidId) {
      toast({
        title: 'Select a Child First',
        description: 'Please choose a kid profile before starting a quiz.',
        variant: 'destructive',
      });
      navigate('/kids');
      return;
    }

    navigate(`/quiz-time/${quizId}`, { state: { kid_id: kidId, kid_grade: kidGrade } });
  };

  // Quiz List View
  if (!id) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Quiz Time</h1>
                <p className="text-sm text-slate-500">Select a quiz to test your knowledge</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-8 py-8">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
          ) : quizList.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-12 h-12 text-amber-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">No Quizzes Available</h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto">Check back later for new quizzes!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizList.map((quizItem) => {
                const isPremium = quizItem.access_type === 'Premium';
                const normalizedStatus = (quizItem.completion_status || '').trim().toLowerCase();
                const isCompleted = Boolean(quizItem.is_completed) || normalizedStatus === 'completed';
                const isInProgress = normalizedStatus === 'in progress';
                return (
                  <button
                    key={quizItem.quiz_id}
                    onClick={() => handleSelectQuiz(quizItem.quiz_id, quizItem.access_type)}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all text-left group relative"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <Trophy className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex flex-col gap-2">
                        {isCompleted && (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-semibold">
                            Completed
                          </span>
                        )}
                        {!isCompleted && isInProgress && (
                          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-semibold">
                            In Progress
                          </span>
                        )}
                        {isPremium && (
                          <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded-full font-bold">
                            Premium
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{quizItem.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-700 text-xs font-semibold">
                        {quizItem.subject}
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                        Grade {quizItem.grade}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // Loading state
  if (isLoading || !quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    
    if (question.answers[index].correct_option) {
      setScore(score + 1);
    }

    setTimeout(() => {
      if (currentQuestion < quiz.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        // Quiz completed - submit results
        submitQuizResult(score + (question.answers[index].correct_option ? 1 : 0));
        setShowResult(true);
      }
    }, 1000);
  };

  const submitQuizResult = async (finalScore: number) => {
    if (!quiz || !kidId) {
      toast({
        title: 'Could Not Save Quiz',
        description: 'Kid profile is missing. Please start the quiz from Kid Profiles.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.post(`/quizzes/${quiz.quiz_id}/submit`, {
        kid_id: kidId,
        score: finalScore,
        total_questions: quiz.questions.length,
      });
      console.log('✅ Quiz result saved to database');
    } catch (error: any) {
      console.error('❌ Failed to submit quiz result:', error);
      // Don't show error to user - quiz completion is more important
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Quiz Complete!</h1>
              </div>
            </div>
          </div>
        </header>

        {/* Result Content */}
        <main className="max-w-3xl mx-auto px-8 py-16">
          <div className="bg-white rounded-3xl p-12 shadow-2xl border border-slate-100 text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <PartyPopper className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              Congratulations!
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              You scored <span className="font-bold text-emerald-600">{score}</span> out of <span className="font-bold">{quiz.questions.length}</span>
            </p>
            <div className="w-full bg-slate-200 rounded-full h-4 mb-6">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-teal-600 h-4 rounded-full transition-all duration-1000"
                style={{ width: `${(score / quiz.questions.length) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-slate-500">
              Redirecting to Home in 2 seconds...
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Quiz Time</h1>
              <p className="text-sm text-slate-500">Question {currentQuestion + 1} of {quiz.questions.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shadow-md">
              Score: {score}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-8">
        {/* Question Card */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-xl border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-800 text-center leading-relaxed">
            {question.question_text}
          </h2>
        </div>

        {/* Answer Options */}
        <div className="space-y-4 mb-8">
          {question.answers.map((answer, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = answer.correct_option;
            const showCorrect = selectedAnswer !== null && isCorrect;
            const showWrong = isSelected && !isCorrect;

            return (
              <button
                key={answer.option_id}
                onClick={() => handleAnswer(index)}
                disabled={selectedAnswer !== null}
                className={cn(
                  'w-full p-6 rounded-2xl border-2 text-left font-semibold transition-all text-lg',
                  selectedAnswer === null && 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-lg',
                  showCorrect && 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-lg',
                  showWrong && 'border-red-500 bg-red-50 text-red-700 shadow-lg',
                  isSelected && !showWrong && !showCorrect && 'border-indigo-500 bg-indigo-50'
                )}
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-700 text-base font-bold mr-4">
                  {String.fromCharCode(65 + index)}
                </span>
                {answer.option_text}
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-600">Progress</span>
            <span className="text-sm font-bold text-indigo-600">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizTime;

