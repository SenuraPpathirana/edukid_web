import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import AppHeader from '@/components/widgets/AppHeader';
import SectionCard from '@/components/widgets/SectionCard';
import PrimaryButton from '@/components/widgets/PrimaryButton';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  answers: Answer[];
}

const QuizQuestions: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const quizData = location.state?.quizData;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      text: '',
      answers: [
        { id: '1a', text: '', isCorrect: false },
        { id: '1b', text: '', isCorrect: false },
        { id: '1c', text: '', isCorrect: false },
        { id: '1d', text: '', isCorrect: false },
      ],
    },
  ]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [language, setLanguage] = useState('english');
  const currentQuestion = questions[currentQuestionIndex];

  const updateQuestionText = (text: string) => {
    const updated = [...questions];
    updated[currentQuestionIndex].text = text;
    setQuestions(updated);
  };

  const updateAnswer = (answerId: string, text: string) => {
    const updated = [...questions];
    const answer = updated[currentQuestionIndex].answers.find(a => a.id === answerId);
    if (answer) answer.text = text;
    setQuestions(updated);
  };

  const toggleCorrectAnswer = (answerId: string) => {
    const updated = [...questions];
    updated[currentQuestionIndex].answers.forEach(a => {
      a.isCorrect = a.id === answerId;
    });
    setQuestions(updated);
  };

  const addAnswer = () => {
    const updated = [...questions];
    const newAnswer: Answer = {
      id: `${currentQuestion.id}${String.fromCharCode(97 + currentQuestion.answers.length)}`,
      text: '',
      isCorrect: false,
    };
    updated[currentQuestionIndex].answers.push(newAnswer);
    setQuestions(updated);
  };

  const removeAnswer = (answerId: string) => {
    if (currentQuestion.answers.length <= 2) return;
    const updated = [...questions];
    updated[currentQuestionIndex].answers = updated[currentQuestionIndex].answers.filter(
      a => a.id !== answerId
    );
    setQuestions(updated);
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: String(questions.length + 1),
      text: '',
      answers: [
        { id: `${questions.length + 1}a`, text: '', isCorrect: false },
        { id: `${questions.length + 1}b`, text: '', isCorrect: false },
        { id: `${questions.length + 1}c`, text: '', isCorrect: false },
        { id: `${questions.length + 1}d`, text: '', isCorrect: false },
      ],
    };
    setQuestions([...questions, newQuestion]);
    setCurrentQuestionIndex(questions.length);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Submit quiz with questions to backend
      await api.post('/quizzes', {
        title: quizData.quizTitle,
        description: quizData.quizTitle, // Use title as description
        time_limit: 30, // Default 30 minutes
        passing_score: quizData.passingScore,
        difficulty_level: 'Medium', // Default difficulty
        grade: quizData.grade,
        subject: quizData.subject,
        access_level: quizData.accessLevel || 'free',
        language: quizData.language || 'english',
        questions: questions, // Include questions array
      });

      toast({
        title: 'Quiz Created Successfully',
        description: `${quizData.quizTitle} has been uploaded with ${questions.length} questions`,
      });

      navigate('/admin/dashboard');
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to create quiz',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isQuestionValid = currentQuestion.text && 
    currentQuestion.answers.every(a => a.text) &&
    currentQuestion.answers.some(a => a.isCorrect);

  return (
    <div className="app-container min-h-screen safe-area-bottom">
      <AppHeader title="Upload Quiz" showBack />
      
      <div className="px-4 py-6 space-y-4">
        {/* Question Navigation */}
        <SectionCard title={`Question ${currentQuestionIndex + 1} of ${questions.length}`}>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {questions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center font-medium transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-gradient-to-br from-[hsl(var(--primary-gradient-start))] to-[hsl(var(--primary-gradient-end))] text-white shadow-lg'
                    : 'bg-card border border-border text-foreground hover:bg-accent'
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={addQuestion}
              className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all"
            >
              <Plus className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </SectionCard>

        {/* Current Question */}
        <SectionCard title="Current Question (1)">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Question Text
            </label>
            <textarea
              value={currentQuestion.text}
              onChange={(e) => updateQuestionText(e.target.value)}
              placeholder="Enter your question here"
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
            />
          </div>
        </SectionCard>

        {/* Answer Section */}
        <SectionCard title="Answer section">
          <div className="space-y-3">
            {currentQuestion.answers.map((answer, index) => (
              <div key={answer.id} className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={answer.isCorrect}
                      onChange={() => toggleCorrectAnswer(answer.id)}
                      className="w-4 h-4 text-primary border-border focus:ring-2 focus:ring-primary/20 focus:border-primary/20"
                    />
                    <span className="text-sm font-medium text-foreground">
                      Correct Answer {index + 1}
                    </span>
                  </label>
                  {currentQuestion.answers.length > 2 && (
                    <button
                      onClick={() => removeAnswer(answer.id)}
                      className="ml-auto p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={answer.text}
                  onChange={(e) => updateAnswer(answer.id, e.target.value)}
                  placeholder={`Enter answer ${index + 1}`}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            ))}
            <button
              onClick={addAnswer}
              className="w-full py-3 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">Add Answer</span>
            </button>
          </div>
        </SectionCard>

        {/* Stock Language */}
        <SectionCard title="Stock Language">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          >
            <option value="sinhala">සිංහල</option>
            <option value="tamil">தமிழ்</option>
            <option value="english">English</option>
          </select>
        </SectionCard>

        {/* Preview Quiz */}
        <SectionCard title="Preview Quiz">
          <div className="p-4 rounded-xl bg-accent/50">
            <h4 className="font-semibold text-foreground mb-3">
              {currentQuestion.text || 'Question text will appear here'}
            </h4>
            <div className="space-y-2">
              {currentQuestion.answers.map((answer, index) => (
                <div
                  key={answer.id}
                  className={`p-3 rounded-lg border transition-all ${
                    answer.isCorrect
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white border border-border flex items-center justify-center text-xs font-medium">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-sm text-foreground">
                      {answer.text || `Answer ${index + 1}`}
                    </span>
                    {answer.isCorrect && (
                      <span className="ml-auto text-xs text-primary font-medium">✓ Correct</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <PrimaryButton
            variant="ghost"
            onClick={() => navigate('/admin/create-quiz')}
            className="flex-1"
          >
            Back
          </PrimaryButton>
          <PrimaryButton
            onClick={handleSubmit}
            disabled={!isQuestionValid || isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </span>
            ) : 'Upload Quiz'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};

export default QuizQuestions;


