import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Landmark,
  Palette,
  Music,
  BookText,
  Award,
  Loader2,
  CheckCircle2,
  Lock,
  Download,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { certificatesService, type SubjectEligibility } from '@/services/certificates.service';
import { progressService } from '@/services/progress.service';
import { subscriptionsService } from '@/services/subscriptions.service';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';

// ─── Subject colour / icon config ────────────────────────────────────────────

type SubjectConfig = {
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  stroke: string;
  bg: string;
};

const SUBJECT_CONFIG: Record<string, SubjectConfig> = {
  Mathematics: { Icon: Calculator, stroke: '#3b82f6', bg: '#eff6ff' },
  Math:        { Icon: Calculator, stroke: '#3b82f6', bg: '#eff6ff' },
  English:     { Icon: BookOpen,   stroke: '#22c55e', bg: '#f0fdf4' },
  Science:     { Icon: FlaskConical, stroke: '#a855f7', bg: '#faf5ff' },
  Geography:   { Icon: Globe,      stroke: '#14b8a6', bg: '#f0fdfa' },
  History:     { Icon: Landmark,   stroke: '#f59e0b', bg: '#fffbeb' },
  Art:         { Icon: Palette,    stroke: '#ec4899', bg: '#fdf2f8' },
  Music:       { Icon: Music,      stroke: '#6366f1', bg: '#eef2ff' },
};

const DEFAULT_CONFIG: SubjectConfig = {
  Icon: BookText,
  stroke: '#64748b',
  bg: '#f8fafc',
};

const getSubjectConfig = (subject: string): SubjectConfig =>
  SUBJECT_CONFIG[subject] ?? DEFAULT_CONFIG;

// ─── Circular progress SVG ───────────────────────────────────────────────────

const RADIUS = 20;
const CIRC = 2 * Math.PI * RADIUS;

const CircleProgress: React.FC<{ percentage: number; stroke: string; dim?: boolean }> = ({
  percentage,
  stroke,
  dim = false,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = CIRC * (1 - clamped / 100);
  return (
    <div className="relative w-14 h-14">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="#e5e7eb" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke={dim ? '#d1d5db' : stroke}
          strokeWidth="4"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold text-foreground">{clamped}%</span>
      </div>
    </div>
  );
};

// ─── Subject card ─────────────────────────────────────────────────────────────

interface SubjectCardProps {
  item: SubjectEligibility;
  isGenerating: boolean;
  isLoading: boolean;
  onGenerate: (subject: string) => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ item, isGenerating, isLoading, onGenerate }) => {
  const { Icon, stroke, bg } = getSubjectConfig(item.subject);

  return (
    <div
      className="rounded-2xl border-2 border-slate-200 flex flex-col items-center gap-4 p-6 hover:shadow-lg transition-all"
      style={{ backgroundColor: bg, minHeight: 280 }}
    >
      {/* Icon bubble */}
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md"
        style={{ backgroundColor: '#fff' }}
      >
        <Icon className="w-8 h-8" style={{ color: stroke }} />
      </div>

      {/* Subject name */}
      <p className="text-base font-bold text-slate-800 text-center leading-tight px-1">
        {item.subject}
      </p>

      {/* Circular progress — hidden during loading, shown after */}
      {isLoading ? (
        <div className="w-16 h-16 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: stroke }} />
        </div>
      ) : (
        <CircleProgress percentage={item.percentage} stroke={stroke} dim={!item.eligible} />
      )}

      {/* Score label */}
      <p className="text-sm text-slate-600 text-center font-medium">
        {item.max_score > 0
          ? `${item.kid_score} / ${item.max_score} pts`
          : `${item.kid_score} pts earned`}
      </p>

      {/* Action — button is hidden while loading */}
      {!isLoading && (
        <div className="mt-auto w-full">
          {item.certificate_issued ? (
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-100 text-green-700 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Certificate Issued
              </div>
              {item.file_url && (
                <a
                  href={item.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="w-full py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90 shadow-md"
                  style={{ backgroundColor: stroke }}
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              )}
            </div>
          ) : item.eligible ? (
            <button
              onClick={() => onGenerate(item.subject)}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl text-white text-sm font-semibold shadow-md disabled:opacity-60 flex items-center justify-center gap-2 transition-all hover:shadow-lg"
              style={{ backgroundColor: stroke }}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating…
                </>
              ) : (
                'Generate Certificate'
              )}
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/60 text-slate-500 text-sm font-medium border border-slate-200">
              <Lock className="w-4 h-4" />
              Need 75% to unlock
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────

const Certificates: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const initialKidId = (location.state as { kid_id?: string } | null)?.kid_id ?? null;

  const [kids, setKids] = useState<KidProfile[]>([]);
  const [selectedKid, setSelectedKid] = useState<string | null>(initialKidId);
  const [subjects, setSubjects] = useState<SubjectEligibility[]>([]);
  const [isLoadingKids, setIsLoadingKids] = useState(true);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
  const [generatingSubject, setGeneratingSubject] = useState<string | null>(null);
  const [progressId, setProgressId] = useState<string | null>(null);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);

  // Load kids list + subscription on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await kidsService.getKids();
        const allKids = res.kids || [];
        // Filter to only show premium kids
        const premiumKids = allKids.filter(kid => kid.premium_status === 'Premium');
        setKids(premiumKids);
        if (!selectedKid && premiumKids.length > 0) setSelectedKid(premiumKids[0].kid_id);
      } catch {
        toast({ title: 'Could not load kids', variant: 'destructive' });
      } finally {
        setIsLoadingKids(false);
      }
    })();

    (async () => {
      try {
        const res = await subscriptionsService.getActiveSubscription();
        if (res.subscription) setSubscriptionId(res.subscription.subscription_id);
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload subjects whenever selected kid changes
  useEffect(() => {
    if (!selectedKid) return;
    setSubjects([]);
    setProgressId(null);
    fetchSubjectEligibility(selectedKid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKid]);

  const fetchSubjectEligibility = async (kidId: string) => {
    setIsLoadingSubjects(true);
    try {
      const res = await certificatesService.getSubjectEligibility(kidId);
      setSubjects(res.subjects || []);
    } catch (err: any) {
      toast({
        title: 'Failed to load subjects',
        description: err.message || 'Could not fetch subject progress',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingSubjects(false);
    }

    // Fetch progress_id in background (needed only when generating)
    try {
      const prog = await progressService.getKidProgress(kidId);
      if (prog?.progress_id) setProgressId(prog.progress_id);
    } catch {}
  };

  const handleGenerate = async (subject: string) => {
    if (!subscriptionId) {
      toast({
        title: 'Premium Required',
        description: 'An active subscription is needed to generate certificates.',
        variant: 'destructive',
      });
      navigate('/premium');
      return;
    }
    if (!progressId) {
      toast({
        title: 'No Progress Record',
        description: 'Complete at least one quiz or game first.',
        variant: 'destructive',
      });
      return;
    }

    setGeneratingSubject(subject);
    try {
      await certificatesService.issueCertificate({
        progress_id: progressId,
        subscription_id: subscriptionId,
        subject,
      });
      toast({
        title: 'Certificate Issued!',
        description: `${subject} certificate generated successfully.`,
      });
      // Re-fetch to update certificate_issued flag
      if (selectedKid) fetchSubjectEligibility(selectedKid);
    } catch (err: any) {
      toast({
        title: 'Failed to Generate',
        description: err.message || 'Could not generate certificate.',
        variant: 'destructive',
      });
    } finally {
      setGeneratingSubject(null);
    }
  };

  // ─── Render loading (kids) ────────────────────────────────────────────────

  if (isLoadingKids) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  // ─── Render no kids ───────────────────────────────────────────────────────

  if (kids.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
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
                <h1 className="text-2xl font-bold text-slate-800">Certificates</h1>
                <p className="text-sm text-slate-500">Generate achievement certificates</p>
              </div>
            </div>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center py-20 gap-4 px-6 text-center">
          <Award className="w-20 h-20 text-slate-300" />
          <p className="font-semibold text-slate-800 text-xl">No Premium Kids</p>
          <p className="text-slate-600">Certificates are only available for kids with premium subscription.</p>
          <button
            onClick={() => navigate('/premium')}
            className="mt-4 px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
          >
            Upgrade to Premium
          </button>
        </div>
      </div>
    );
  }

  // ─── Compute summary counts ───────────────────────────────────────────────

  const eligibleCount = subjects.filter(s => s.eligible && !s.certificate_issued).length;
  const issuedCount   = subjects.filter(s => s.certificate_issued).length;

  // ─── Main render ──────────────────────────────────────────────────────────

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
              <h1 className="text-2xl font-bold text-slate-800">Certificates</h1>
              <p className="text-sm text-slate-500">Generate achievement certificates</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Kid selector pills */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide mb-6">
          {kids.map(kid => (
            <button
              key={kid.kid_id}
              onClick={() => setSelectedKid(kid.kid_id)}
              className={cn(
                'flex-shrink-0 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all',
                selectedKid === kid.kid_id
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-slate-700 border-2 border-slate-200 hover:border-indigo-300'
              )}
            >
              {kid.fname} {kid.lname}
            </button>
          ))}
        </div>

        {/* Summary strip — only after data loads */}
        {!isLoadingSubjects && subjects.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 p-6 text-center">
              <p className="text-3xl font-bold text-amber-600 mb-1">{eligibleCount}</p>
              <p className="text-sm text-amber-700 font-medium">Unlocked</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 p-6 text-center">
              <p className="text-3xl font-bold text-green-600 mb-1">{issuedCount}</p>
              <p className="text-sm text-green-700 font-medium">Issued</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 p-6 text-center">
              <p className="text-3xl font-bold text-slate-600 mb-1">{subjects.length}</p>
              <p className="text-sm text-slate-600 font-medium">Subjects</p>
            </div>
          </div>
        )}

        {/* Subject cards grid */}
        {isLoadingSubjects ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            <p className="text-slate-600">Loading subject progress…</p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <Award className="w-16 h-16 text-slate-300" />
            <p className="font-semibold text-slate-800 text-lg">No subjects yet</p>
            <p className="text-slate-600">
              Complete quizzes or games to track subject progress.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {subjects.map(item => (
              <SubjectCard
                key={item.subject}
                item={item}
                isLoading={isLoadingSubjects}
                isGenerating={generatingSubject === item.subject}
                onGenerate={handleGenerate}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Certificates;
