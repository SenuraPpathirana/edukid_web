import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Sparkles, ChevronLeft, ChevronRight, Loader2, X, AlertTriangle, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const PremiumPlans: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPackage, setSelectedPackage] = useState(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [kids, setKids] = useState<KidProfile[]>([]);
  const [selectedKids, setSelectedKids] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showKidSelector, setShowKidSelector] = useState(false);
  const [selectAllMode, setSelectAllMode] = useState(false);

  // Only show kids that are not already Premium
  const availableKids = kids.filter(k => k.premium_status !== 'Premium');

  useEffect(() => {
    fetchKids();
  }, []);

  const fetchKids = async () => {
    setIsLoading(true);
    try {
      const response = await kidsService.getKids();
      setKids(response.kids || []);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Profiles',
        description: error.message || 'Could not fetch kid profiles',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKidToggle = (kidId: string) => {
    setSelectedKids(prev => {
      const newSet = new Set(prev);
      if (newSet.has(kidId)) {
        // Remove if already selected
        newSet.delete(kidId);
      } else {
        // Add if under the limit
        if (newSet.size < currentPackage.profiles) {
          newSet.add(kidId);
        } else {
          // Show toast if trying to exceed limit
          toast({
            title: 'Selection Limit Reached',
            description: `You can only select up to ${currentPackage.profiles} profile${currentPackage.profiles > 1 ? 's' : ''} for this package.`,
            variant: 'destructive',
          });
        }
      }
      return newSet;
    });
  };

  const handleAddProfiles = () => {
    if (kids.length === 0) {
      toast({ title: 'No Profiles', description: 'Please create a kid profile first.' });
      return;
    }
    if (availableKids.length === 0) {
      toast({ title: 'All Profiles Premium', description: 'All your kid profiles are already premium.' });
      return;
    }
    setSelectAllMode(false);
    setSelectedKids(new Set());
    setShowKidSelector(true);
  };

  const handleAddAll = () => {
    if (kids.length === 0) {
      toast({ title: 'No Profiles', description: 'Please create a kid profile first.' });
      return;
    }
    if (availableKids.length === 0) {
      toast({ title: 'All Profiles Premium', description: 'All your kid profiles are already premium.' });
      return;
    }

    setSelectAllMode(true);
    // Select up to the package limit
    const kidsToSelect = availableKids.slice(0, currentPackage.profiles).map(k => k.kid_id);
    setSelectedKids(new Set(kidsToSelect));
    setShowKidSelector(true);
  };

  const handleConfirmSelection = () => {
    if (selectedKids.size === 0) {
      toast({
        title: 'No Profiles Selected',
        description: 'Please select at least one profile',
        variant: 'destructive',
      });
      return;
    }

    if (selectedKids.size > currentPackage.profiles) {
      toast({
        title: 'Too Many Profiles Selected',
        description: `Please select up to ${currentPackage.profiles} profile${currentPackage.profiles > 1 ? 's' : ''} for this package.`,
        variant: 'destructive',
      });
      return;
    }

    const paymentData = {
      selectedKids: Array.from(selectedKids),
      packageId: currentPackage.id,
      packageName: currentPackage.name,
      billing: billing,
      amount: billing === 'monthly' ? currentPackage.monthly : currentPackage.yearly,
    };
    
    localStorage.setItem('pendingPremiumUpgrade', JSON.stringify(paymentData));
    
    navigate('/payment', { 
      state: { 
        from: 'premium',
        selectedKids: Array.from(selectedKids),
        packageDetails: paymentData
      } 
    });
  };

  const benefits = [
    t('premium.benefits.allMaterials'),
    t('premium.benefits.allGames'),
    t('premium.benefits.unlimitedQuiz'),
    t('premium.benefits.certificates'),
    t('premium.benefits.multipleProfiles'),
    t('premium.benefits.noAds'),
  ];

  const packages = [
    {
      id: 1,
      profiles: 1,
      name: t('premium.packages.oneKid'),
      monthly: 'LKR 999',
      yearly: 'LKR 9,990',
      yearlyDiscount: '17%',
    },
    {
      id: 2,
      profiles: 3,
      name: t('premium.packages.threeKids'),
      monthly: 'LKR 1,999',
      yearly: 'LKR 19,990',
      yearlyDiscount: '17%',
      popular: true,
    },
    {
      id: 3,
      profiles: 5,
      name: t('premium.packages.fiveKids'),
      monthly: 'LKR 2,999',
      yearly: 'LKR 29,990',
      yearlyDiscount: '17%',
    },
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.offsetWidth;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const currentPackage = packages.find(p => p.id === selectedPackage) || packages[1];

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
              <h1 className="text-2xl font-bold text-slate-800">{t('premium.premiumPlans')}</h1>
              <p className="text-sm text-slate-500">Unlock all features for your kids</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-2">
            {t('premium.upgradeToPremium')}
          </h2>
          <p className="text-slate-600 text-lg">
            {t('auth.tagline')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Benefits */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 sticky top-24">
              <h3 className="font-semibold text-slate-800 text-lg mb-4">{t('premium.whatsIncluded')}</h3>
              <div className="space-y-3">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-sm text-slate-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Plans & Checkout */}
          <div className="lg:col-span-2 space-y-6">
            {/* Billing Toggle */}
            <div className="flex gap-2 p-1 bg-white rounded-xl shadow-sm border border-slate-100">
              <button
                onClick={() => setBilling('monthly')}
                className={cn(
                  'flex-1 py-3 rounded-lg text-sm font-semibold transition-all',
                  billing === 'monthly'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-800'
                )}
              >
                {t('premium.monthly')}
              </button>
              <button
                onClick={() => setBilling('yearly')}
                className={cn(
                  'flex-1 py-3 rounded-lg text-sm font-semibold transition-all relative',
                  billing === 'yearly'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-800'
                )}
              >
                {t('premium.yearly')}
                <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-green-500 text-white text-xs font-bold">
                  -17%
                </span>
              </button>
            </div>

            {/* Package Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg.id)}
                  className={cn(
                    "cursor-pointer transition-all rounded-2xl p-6 border-2 relative",
                    selectedPackage === pkg.id
                      ? "border-indigo-600 bg-indigo-50 shadow-xl scale-105"
                      : "border-slate-200 bg-white hover:border-indigo-300 hover:shadow-lg"
                  )}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-lg">
                      {t('premium.mostPopular')}
                    </div>
                  )}
                  <div className="text-center mt-2">
                    <h4 className="text-lg font-bold text-slate-800 mb-3">{pkg.name}</h4>
                    <div className="text-3xl font-bold text-indigo-600 mb-2">
                      {billing === 'monthly' ? pkg.monthly : pkg.yearly}
                    </div>
                    <p className="text-sm text-slate-500 mb-2">
                      {billing === 'monthly' ? `/${t('premium.monthly').toLowerCase()}` : `/${t('premium.yearly').toLowerCase()}`}
                    </p>
                    {billing === 'yearly' && (
                      <p className="text-sm text-green-600 font-semibold">{t('premium.save')} {pkg.yearlyDiscount}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Card */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200 shadow-lg">
              <div className="text-center">
                <p className="text-sm text-slate-600 mb-2">{t('premium.youSelected')}</p>
                <p className="text-xl font-bold text-slate-800 mb-2">{currentPackage.name}</p>
                <p className="text-4xl font-bold text-indigo-600">
                  {billing === 'monthly' ? currentPackage.monthly : currentPackage.yearly}
                  <span className="text-lg font-normal text-slate-600 ml-1">
                    {billing === 'monthly' ? `/${t('premium.monthly').toLowerCase()}` : `/${t('premium.yearly').toLowerCase()}`}
                  </span>
                </p>
                {billing === 'yearly' && (
                  <p className="text-sm text-green-600 font-semibold mt-2">{t('premium.save')} {currentPackage.yearlyDiscount}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleAddProfiles}
                disabled={isLoading}
                className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('premium.goToCheckout')}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAddProfiles}
                  disabled={isLoading || kids.length === 0}
                  className="px-4 py-3 rounded-xl border-2 border-indigo-600 text-indigo-600 font-semibold hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('premium.addProfile')}
                </button>
                <button
                  onClick={handleAddAll}
                  disabled={isLoading || kids.length === 0}
                  className="px-4 py-3 rounded-xl border-2 border-indigo-600 text-indigo-600 font-semibold hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('premium.addAll')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Kid Profile Selector Modal */}
      <Dialog open={showKidSelector} onOpenChange={setShowKidSelector}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectAllMode ? 'Upgrade All Profiles' : 'Select Profiles to Upgrade'}
            </DialogTitle>
            <DialogDescription>
              {selectAllMode 
                ? `Selected profiles will be upgraded after payment (${currentPackage.profiles} profile${currentPackage.profiles > 1 ? 's' : ''} max)`
                : `Choose up to ${currentPackage.profiles} profile${currentPackage.profiles > 1 ? 's' : ''} for your ${currentPackage.name} package`
              }
            </DialogDescription>
          </DialogHeader>

          {/* Important Warning Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-2">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-900 mb-1">
                  Important: Verify Grade Before Upgrading
                </p>
                <p className="text-xs text-amber-800">
                  Once upgraded to premium, the grade and age cannot be changed until the subscription ends. Please ensure the grade is correct before proceeding.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto py-4">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : availableKids.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                All kid profiles are already premium!
              </div>
            ) : (
              availableKids.map((kid) => (
                <div
                  key={kid.kid_id}
                  onClick={() => handleKidToggle(kid.kid_id)}
                  className="flex items-center space-x-3 p-4 rounded-xl border-2 border-slate-200 transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <Checkbox
                    id={kid.kid_id}
                    checked={selectedKids.has(kid.kid_id)}
                    onCheckedChange={() => handleKidToggle(kid.kid_id)}
                  />
                  <Label
                    htmlFor={kid.kid_id}
                    className="flex-1 cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-slate-800">
                        {kid.fname} {kid.lname}
                      </p>
                      <p className="text-sm text-slate-500">
                        Grade {kid.grade} · Age {kid.age}
                      </p>
                    </div>
                  </Label>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                setShowKidSelector(false);
                setSelectedKids(new Set());
              }}
              disabled={isUpdating}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmSelection}
              disabled={selectedKids.size === 0 || selectedKids.size > currentPackage.profiles}
              className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedKids.size > currentPackage.profiles ? (
                `Limit: ${currentPackage.profiles} Profile${currentPackage.profiles !== 1 ? 's' : ''}`
              ) : (
                `Proceed to Checkout (${selectedKids.size})`
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PremiumPlans;

