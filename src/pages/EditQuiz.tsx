import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Plus, Trash2, Save, X, Menu, FileQuestion } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Answer {
  option_id?: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  question_id?: string;
  text: string;
  answers: Answer[];
}

const EditQuiz: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formData, setFormData] = useState({
    quizTitle: '',
    score: '',
    accessLevel: 'free',
    grade: '',
    subject: '',
    language: '',
  });
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  const fetchQuiz = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ quiz: any }>(`/quizzes/${id}`);
      const quiz = response.quiz;
      
      setFormData({
        quizTitle: quiz.title || '',
        score: quiz.score?.toString() || '',
        accessLevel: quiz.access_type?.toLowerCase() || 'free',
        grade: quiz.grade || '',
        subject: quiz.subject || '',
        language: quiz.language || '',
      });

      if (quiz.questions && quiz.questions.length > 0) {
        const loadedQuestions = quiz.questions.map((q: any) => ({
          question_id: q.question_id,
          text: q.question_text,
          answers: (q.answers || []).map((a: any) => ({
            option_id: a.option_id,
            text: a.option_text,
            isCorrect: a.correct_option || false,
          })),
        }));
        setQuestions(loadedQuestions);
      }
    } catch (error: any) {
      toast({
        title: 'Failed to Load Quiz',
        description: error.message || 'Could not fetch quiz details',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (questions.length === 0) {
        throw new Error('Please add at least one question');
      }

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.text.trim()) {
          throw new Error(`Question ${i + 1} text is required`);
        }
        if (q.answers.length < 2) {
          throw new Error(`Question ${i + 1} must have at least 2 answers`);
        }
        const hasCorrect = q.answers.some(a => a.isCorrect);
        if (!hasCorrect) {
          throw new Error(`Question ${i + 1} must have at least one correct answer`);
        }
      }

      await api.put(`/quizzes/${id}`, {
        title: formData.quizTitle,
        passing_score: formData.score,
        grade: formData.grade,
        subject: formData.subject,
        access_level: formData.accessLevel,
        language: formData.language,
        questions: questions.map(q => ({
          text: q.text,
          answers: q.answers.map(a => ({
            text: a.text,
            isCorrect: a.isCorrect,
          })),
        })),
      });

      toast({
        title: 'Quiz Updated Successfully',
        description: 'The quiz has been updated',
      });

      navigate('/admin/quiz-library');
    } catch (error: any) {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update quiz',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      text: '',
      answers: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ],
    }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, text: string) => {
    const updated = [...questions];
    updated[index].text = text;
    setQuestions(updated);
  };

  const addAnswer = (questionIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].answers.push({ text: '', isCorrect: false });
    setQuestions(updated);
  };

  const removeAnswer = (questionIndex: number, answerIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].answers = updated[questionIndex].answers.filter((_, i) => i !== answerIndex);
    setQuestions(updated);
  };

  const updateAnswer = (questionIndex: number, answerIndex: number, text: string) => {
    const updated = [...questions];
    updated[questionIndex].answers[answerIndex].text = text;
    setQuestions(updated);
  };

  const toggleCorrectAnswer = (questionIndex: number, answerIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].answers[answerIndex].isCorrect = !updated[questionIndex].answers[answerIndex].isCorrect;
    setQuestions(updated);
  };

  const isValid = formData.quizTitle && formData.score && questions.length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Edit Quiz</h1>
                <p className="text-sm text-slate-500">Update assessment quiz for students</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/quiz-library')}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isValid || isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Update Quiz
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column - Form Fields */}
            <div className="col-span-8 space-y-6">
              {/* Quiz Details */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Quiz Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Quiz Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.quizTitle}
                      onChange={(e) => setFormData({ ...formData, quizTitle: e.target.value })}
                      placeholder="Enter quiz title"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Maximum Score <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.score}
                      onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                      placeholder="Enter maximum score"
                      min="0"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Quiz Settings */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Quiz Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Grade</label>
                    <select
                      value={formData.grade}
                      onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="">Select grade</option>
                      <option value="grade-1">Grade 1</option>
                      <option value="grade-2">Grade 2</option>
                      <option value="grade-3">Grade 3</option>
                      <option value="grade-4">Grade 4</option>
                      <option value="grade-5">Grade 5</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="">Select subject</option>
                      <option value="mathematics">Mathematics</option>
                      <option value="science">Science</option>
                      <option value="english">English</option>
                      <option value="sinhala">Sinhala</option>
                      <option value="tamil">Tamil</option>
                      <option value="history">History</option>
                      <option value="geography">Geography</option>
                      <option value="ict">ICT</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                    <select
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="">Select language</option>
                      <option value="sinhala">සිංහල</option>
                      <option value="tamil">தமிழ்</option>
                      <option value="english">English</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Questions Section */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-800">Questions ({questions.length})</h3>
                  <button
                    onClick={addQuestion}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Question
                  </button>
                </div>
                <div className="space-y-4">
                  {questions.map((question, qIndex) => (
                    <div key={qIndex} className="p-5 rounded-xl border-2 border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-purple-50/50">
                      <div className="flex items-start justify-between mb-3">
                        <label className="block text-sm font-bold text-slate-800">
                          Question {qIndex + 1}
                        </label>
                        <button
                          onClick={() => removeQuestion(qIndex)}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <input
                        type="text"
                        value={question.text}
                        onChange={(e) => updateQuestion(qIndex, e.target.value)}
                        placeholder="Enter question text"
                        className="w-full px-4 py-3 rounded-xl border-2 border-indigo-100 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all mb-3"
                      />

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-600 mb-2">
                          Answers (check correct ones)
                        </label>
                        {question.answers.map((answer, aIndex) => (
                          <div key={aIndex} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={answer.isCorrect}
                              onChange={() => toggleCorrectAnswer(qIndex, aIndex)}
                              className="w-4 h-4 text-indigo-600 rounded border-2 border-slate-300 focus:ring-2 focus:ring-indigo-500"
                            />
                            <input
                              type="text"
                              value={answer.text}
                              onChange={(e) => updateAnswer(qIndex, aIndex, e.target.value)}
                              placeholder={`Answer ${aIndex + 1}`}
                              className="flex-1 px-3 py-2 rounded-lg border-2 border-indigo-100 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                            {question.answers.length > 2 && (
                              <button
                                onClick={() => removeAnswer(qIndex, aIndex)}
                                className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={() => addAnswer(qIndex)}
                          className="text-xs text-indigo-600 hover:text-indigo-700 font-bold hover:underline"
                        >
                          + Add Answer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Preview & Settings */}
            <div className="col-span-4 space-y-6">
              {/* Access Level */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Access Level</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:bg-slate-50 cursor-pointer transition-all has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50">
                    <input
                      type="radio"
                      name="accessLevel"
                      value="free"
                      checked={formData.accessLevel === 'free'}
                      onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
                      className="w-5 h-5 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="block font-bold text-slate-700">Free Access</span>
                      <span className="text-xs text-slate-500">Available to all users</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:bg-slate-50 cursor-pointer transition-all has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50">
                    <input
                      type="radio"
                      name="accessLevel"
                      value="premium"
                      checked={formData.accessLevel === 'premium'}
                      onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
                      className="w-5 h-5 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="block font-bold text-slate-700">Premium Only</span>
                      <span className="text-xs text-slate-500">Requires subscription</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Quiz Preview Info */}
              <div className="bg-gradient-to-br from-amber-600 to-orange-600 rounded-2xl p-6 text-white shadow-xl">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FileQuestion className="w-5 h-5" />
                  Quiz Preview
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm opacity-75 mb-1">Title</p>
                    <p className="font-semibold">{formData.quizTitle || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-75 mb-1">Max Score</p>
                    <p className="font-semibold">{formData.score || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-75 mb-1">Questions</p>
                    <p className="font-semibold">{questions.length}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-75 mb-1">Subject</p>
                    <p className="font-semibold">{formData.subject || 'Not set'}</p>
                  </div>
                </div>
              </div>

              {/* Help Card */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-amber-900 mb-2">💡 Tips</h3>
                <ul className="text-sm text-amber-800 space-y-2">
                  <li>• Write clear questions</li>
                  <li>• Mark correct answers</li>
                  <li>• Add at least 2 answers per question</li>
                  <li>• Test quiz before publishing</li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditQuiz;
