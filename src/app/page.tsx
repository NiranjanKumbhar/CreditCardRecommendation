'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, UserSpendProfile, PointBreakdown } from '@/types';
import { rankCardsByROI, UserProfileFilters } from '@/lib/engine';
import rawData from '@/data/top_credit_cards.json';
import { Calculator, Plane, Utensils, ShoppingCart, Fuel, Bus, Tv, Wallet, ChevronDown, ChevronUp, Sparkles, CheckCircle2, Gift, ExternalLink, AlertTriangle, ShieldCheck, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';

const STATIC_CARDS = rawData as CreditCard[];

export default function RecommenderWizard() {
  const [step, setStep] = useState(0);

  const [spend, setSpend] = useState<UserSpendProfile>({
    travel: 400,
    dining: 500,
    groceries: 400,
    gas: 150,
    transit: 50,
    streaming: 50,
    everything_else: 1000,
  });

  const [filters, setFilters] = useState<UserProfileFilters>({
    credit_score: 'good',
    required_benefits: []
  });

  const [topCards, setTopCards] = useState<(CreditCard & { roi: any })[]>([]);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [showAllCards, setShowAllCards] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  // Engine recalculation
  useEffect(() => {
    if (step >= 4) {
      const annualSpend = {
        travel: spend.travel * 12,
        dining: spend.dining * 12,
        groceries: spend.groceries * 12,
        gas: spend.gas * 12,
        transit: spend.transit * 12,
        streaming: spend.streaming * 12,
        everything_else: spend.everything_else * 12,
      };
      // Short delay for the fake loader if needed
      const ranked = rankCardsByROI(STATIC_CARDS, annualSpend, filters);
      setTopCards(ranked);
    }
  }, [spend, filters, step]);

  // Fake loading step
  useEffect(() => {
    if (step === 4) {
      const timer = setTimeout(() => {
        setStep(5);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSpend({ ...spend, [e.target.name]: Number(e.target.value) });
  };

  const toggleMath = (id: string) => {
    if (expandedCardId === id) setExpandedCardId(null);
    else setExpandedCardId(id);
  };

  const fadeVariants = {
    hidden: { opacity: 0, scale: 0.98, y: 10 },
    visible: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.98, y: -10 }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-white/5 py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3" onClick={() => setStep(0)} role="button">
            <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight flex items-center gap-1">Wealth<span className="text-emerald-400">Optimizer</span></h1>
            </div>
          </div>
          {step > 0 && step < 5 && (
            <div className="flex gap-1.5">
               {[1,2,3,4].map(s => (
                 <div key={s} className={`h-1.5 w-6 rounded-full transition-colors duration-500 ${step >= s ? 'bg-emerald-500' : 'bg-slate-800'}`} />
               ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Wizard Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 overflow-x-hidden">
        <AnimatePresence mode="wait">
          
          {/* STEP 0: Landing */}
          {step === 0 && (
            <motion.div key="step0" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="max-w-2xl text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-sm font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-4 h-4" /> Fiduciary-Grade Engine
              </div>
              <h2 className="text-5xl sm:text-7xl font-black tracking-tight leading-tight">
                Find your perfect <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Wallet Strategy.</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-xl mx-auto font-medium">
                Stop guessing. Our engine calculates exact mathematical ROI across 87+ premium credit cards based entirely on your unique lifestyle and eligibility.
              </p>
              <button onClick={() => setStep(1)} className="mt-8 group relative inline-flex items-center justify-center gap-3 bg-white text-slate-950 px-8 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105 active:scale-95">
                Start Optimization <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {/* STEP 1: CREDIT SCORE */}
          {step === 1 && (
            <motion.div key="step1" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="max-w-xl w-full">
              <h2 className="text-3xl sm:text-4xl font-black mb-2 text-center">What is your credit score?</h2>
              <p className="text-center text-slate-400 mb-10 font-medium">We filter out cards you won't get approved for.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'excellent', label: 'Excellent', sub: '740+' },
                  { id: 'good', label: 'Good', sub: '670 - 739' },
                  { id: 'fair', label: 'Fair', sub: '580 - 669' },
                  { id: 'poor', label: 'Rebuilding', sub: '< 580' }
                ].map((s) => (
                  <button 
                    key={s.id} 
                    onClick={() => setFilters({...filters, credit_score: s.id as any})}
                    className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                      filters.credit_score === s.id 
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                      : 'bg-slate-900 border-white/5 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <span className="text-xl font-bold">{s.label}</span>
                    <span className="text-sm opacity-60 mt-1">{s.sub}</span>
                  </button>
                ))}
              </div>

              <WizardNav onBack={() => setStep(0)} onNext={() => setStep(2)} />
            </motion.div>
          )}

          {/* STEP 2: MUST-HAVE PERKS */}
          {step === 2 && (
            <motion.div key="step2" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="max-w-xl w-full">
              <h2 className="text-3xl sm:text-4xl font-black mb-2 text-center">Any must-have features?</h2>
              <p className="text-center text-slate-400 mb-10 font-medium">Select perks that are non-negotiable for you.</p>
              
              <div className="space-y-3">
                {[
                  { id: 'no_ftf', label: 'No Foreign Transaction Fees', icon: <Plane className="w-5 h-5" /> },
                  { id: 'lounge_access', label: 'Airport Lounge Access', icon: <Utensils className="w-5 h-5" /> },
                  { id: 'tsa_precheck', label: 'TSA PreCheck / Global Entry', icon: <ShieldCheck className="w-5 h-5" /> },
                  { id: 'hotel_status', label: 'Automatic Hotel Elite Status', icon: <Gift className="w-5 h-5" /> }
                ].map((perk) => {
                  const isSelected = filters.required_benefits.includes(perk.id);
                  return (
                    <button 
                      key={perk.id}
                      onClick={() => {
                        if (isSelected) setFilters({...filters, required_benefits: filters.required_benefits.filter(id => id !== perk.id)});
                        else setFilters({...filters, required_benefits: [...filters.required_benefits, perk.id]});
                      }}
                      className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-colors ${
                        isSelected 
                        ? 'bg-emerald-500/10 border-emerald-500 text-white' 
                        : 'bg-slate-900 border-white/5 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={isSelected ? 'text-emerald-400' : 'text-slate-500'}>{perk.icon}</div>
                        <span className="font-bold">{perk.label}</span>
                      </div>
                      <div className={`w-6 h-6 rounded flex items-center justify-center border ${isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'}`}>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <WizardNav onBack={() => setStep(1)} onNext={() => setStep(3)} />
            </motion.div>
          )}

          {/* STEP 3: LIFESTYLE SPEND */}
          {step === 3 && (
            <motion.div key="step3" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="max-w-xl w-full">
              <h2 className="text-3xl sm:text-4xl font-black mb-2 text-center">Monthly Spending</h2>
              <p className="text-center text-slate-400 mb-10 font-medium">Be as precise as you want. We use this to calculate exact ROI.</p>
              
              <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 space-y-6">
                <SliderInput name="dining" label="Dining" icon={<Utensils className="w-4 h-4 text-orange-400" />} value={spend.dining} max={3000} onChange={handleSliderChange} onInputChange={(e: any) => setSpend({...spend, dining: Number(e.target.value)})} />
                <SliderInput name="groceries" label="Groceries" icon={<ShoppingCart className="w-4 h-4 text-emerald-400" />} value={spend.groceries} max={3000} onChange={handleSliderChange} onInputChange={(e: any) => setSpend({...spend, groceries: Number(e.target.value)})} />
                <SliderInput name="travel" label="Travel & Hotels" icon={<Plane className="w-4 h-4 text-blue-400" />} value={spend.travel} max={5000} onChange={handleSliderChange} onInputChange={(e: any) => setSpend({...spend, travel: Number(e.target.value)})} />
                <SliderInput name="gas" label="Gas" icon={<Fuel className="w-4 h-4 text-red-400" />} value={spend.gas} max={2000} onChange={handleSliderChange} onInputChange={(e: any) => setSpend({...spend, gas: Number(e.target.value)})} />
                <SliderInput name="everything_else" label="Everything Else" icon={<Wallet className="w-4 h-4 text-slate-400" />} value={spend.everything_else} max={15000} onChange={handleSliderChange} onInputChange={(e: any) => setSpend({...spend, everything_else: Number(e.target.value)})} />
              </div>

              <WizardNav onBack={() => setStep(2)} onNext={() => setStep(4)} nextLabel="Calculate Math" />
            </motion.div>
          )}

          {/* STEP 4: ANALYZING (LOADING STATE) */}
          {step === 4 && (
            <motion.div key="step4" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="flex flex-col items-center justify-center text-center">
              <Loader2 className="w-16 h-16 text-emerald-500 animate-spin mb-6" />
              <h2 className="text-3xl font-black mb-2">Crunching the Math...</h2>
              <p className="text-slate-400">Scanning 87+ cards against your profile.</p>
            </motion.div>
          )}

          {/* STEP 5: RESULTS */}
          {step === 5 && (
            <motion.div key="step5" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-4xl mx-auto pb-20">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-black text-white">Recommended Portfolio</h2>
                  <p className="text-slate-400 mt-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Based on ${Object.values(spend).reduce((a,b)=>a+b, 0).toLocaleString()}/mo spend & {filters.credit_score} credit
                  </p>
                </div>
                <button onClick={() => setStep(1)} className="text-sm font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-5 py-2.5 rounded-full transition-colors flex-shrink-0">
                  Edit Profile
                </button>
              </div>

              {topCards.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide w-full max-w-full">
                  {['All', 'Flexible Travel', 'Airlines', 'Hotels', 'Cash Back'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setActiveCategory(cat); setShowAllCards(false); }}
                      className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-bold transition-all ${
                        activeCategory === cat 
                        ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' 
                        : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:border-white/30'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-8">
                {topCards.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-white/5 rounded-3xl p-12 text-center shadow-xl">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-white mb-2">No Match Found</h3>
                    <p className="text-slate-400 max-w-lg mx-auto mb-8 leading-relaxed">
                      Based on your strict fiduciary criteria, we didn't find any premium cards that match your profile right now. 
                      For Rebuilding or Fair credit, we recommend starting with a secured card to build history first.
                    </p>
                    <button onClick={() => setStep(1)} className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm tracking-wide rounded-full transition-colors shadow-lg">
                      Adjust Profile Requirements
                    </button>
                  </motion.div>
                ) : (
                <>
                  <AnimatePresence>
                    {topCards
                      .filter(c => {
                        if (activeCategory === 'All') return true;
                        const n = c.name.toLowerCase();
                        if (activeCategory === 'Airlines') return n.includes('delta') || n.includes('united') || n.includes('southwest') || n.includes('american airlines') || n.includes('jetblue') || n.includes('alaska');
                        if (activeCategory === 'Hotels') return n.includes('hilton') || n.includes('marriott') || n.includes('hyatt') || n.includes('wyndham') || n.includes('ihg');
                        if (activeCategory === 'Cash Back') return c.reward_program === 'Cash Back';
                        return !n.includes('delta') && !n.includes('united') && !n.includes('southwest') && !n.includes('american airlines') && !n.includes('jetblue') && !n.includes('alaska') && !n.includes('hilton') && !n.includes('marriott') && !n.includes('hyatt') && !n.includes('wyndham') && !n.includes('ihg') && c.reward_program !== 'Cash Back';
                      })
                      .slice(0, showAllCards ? Math.min(topCards.length, 10) : 3).map((card, index) => (
                    <motion.div 
                      layout
                      key={card.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1, type: 'spring' }}
                      className={`group relative overflow-hidden rounded-3xl border ${
                        index === 0 
                          ? 'bg-gradient-to-br from-emerald-950/40 to-slate-900 border-emerald-500/40 shadow-[0_0_50px_-15px_rgba(16,185,129,0.2)]' 
                          : 'bg-slate-900 border-white/5 shadow-xl'
                      }`}
                    >
                      {index === 0 && (
                        <div className="absolute top-0 right-0 z-20 bg-gradient-to-l from-emerald-500 to-emerald-400 text-white text-xs font-bold px-6 py-1.5 rounded-bl-2xl shadow-lg">
                          #1 Optimal Match
                        </div>
                      )}

                      <div className="p-6 sm:p-8">
                        <div className="flex flex-col md:flex-row justify-between gap-8 md:gap-12">
                          
                          {/* Card UI */}
                          <div className="flex-shrink-0 flex items-center justify-center">
                            <VirtualCard name={card.name} issuer={card.issuer} network={card.network} />
                          </div>

                          {/* Info */}
                          <div className="flex-1 space-y-4">
                            <div>
                              <h3 className="text-2xl font-extrabold text-white leading-tight">{card.name}</h3>
                              <p className="text-sm font-medium text-emerald-400 mt-1">{card.reward_program}</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
                                <p className="text-xs text-slate-400 font-medium mb-0.5">Annual Fee</p>
                                <p className="text-lg font-bold text-white">${card.annual_fee}</p>
                              </div>
                              <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
                                <p className="text-xs text-slate-400 font-medium mb-0.5">Points Earned</p>
                                <p className="text-lg font-bold text-cyan-400">{card.roi.total_points.toLocaleString()}</p>
                              </div>
                            </div>

                            {card.welcome_bonus && (
                              <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                                <Gift className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-0.5">Welcome Offer</p>
                                  <p className="text-sm font-semibold text-amber-100 leading-snug">{card.welcome_bonus}</p>
                                </div>
                              </div>
                            )}

                            <div className="space-y-2 pt-2">
                               {card.key_benefits.slice(0, 3).map(b => (
                                  <div key={b} className="flex items-start gap-2.5 text-sm text-slate-300">
                                     <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                     <p className="leading-snug">{b}</p>
                                  </div>
                               ))}
                            </div>
                          </div>

                          {/* ROI */}
                          <div className="w-full md:w-64 bg-slate-950 border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
                            <p className="text-sm text-slate-400 font-medium mb-1">Net Annual ROI</p>
                            <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                              ${card.roi.net_value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </p>
                            <p className="text-xs text-slate-500 mt-2">After ${card.annual_fee} fee deducted</p>
                            
                            <a 
                              href={card.apply_url || '#'} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="mt-8 pt-4 w-full py-3 flex items-center justify-center gap-2 text-sm font-bold bg-white text-slate-950 rounded-xl hover:bg-emerald-400 hover:text-white transition-colors"
                            >
                              Apply Officially <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>

                        {/* Breakdown Toggle */}
                        <div className="mt-8 pt-6 border-t border-white/5">
                          <button 
                            onClick={() => toggleMath(card.id)}
                            className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors w-full justify-center md:justify-start"
                          >
                            {expandedCardId === card.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            {expandedCardId === card.id ? "Hide Math" : "See the Math (Absolute Transparency)"}
                          </button>

                          <AnimatePresence>
                            {expandedCardId === card.id && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <div className="mt-6 bg-slate-950/50 rounded-2xl border border-white/5 overflow-x-auto">
                                  <table className="w-full text-sm text-left min-w-[500px]">
                                    <thead className="bg-slate-900/80 text-xs uppercase text-slate-500 border-b border-white/5">
                                      <tr>
                                        <th className="px-6 py-4 font-medium">Category</th>
                                        <th className="px-6 py-4 font-medium text-right">Annual Spend</th>
                                        <th className="px-6 py-4 font-medium text-center">Multiplier</th>
                                        <th className="px-6 py-4 font-medium text-right">Points Earned</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {card.roi.breakdown.map((item: PointBreakdown, idx: number) => (
                                        <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                                          <td className="px-6 py-4 font-medium text-slate-300">{item.label}</td>
                                          <td className="px-6 py-4 text-right text-slate-400">${item.category_spend.toLocaleString()}</td>
                                          <td className="px-6 py-4 text-center">
                                            <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md text-xs font-bold border border-emerald-500/20">{item.multiplier}x</span>
                                          </td>
                                          <td className="px-6 py-4 text-right font-bold text-cyan-400">{item.points.toLocaleString()}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                    <tfoot className="bg-slate-900/80 border-t border-white/10">
                                      <tr>
                                        <td colSpan={3} className="px-6 py-4 text-right font-bold text-white">Gross Value:</td>
                                        <td className="px-6 py-4 text-right font-bold text-emerald-400">${card.roi.gross_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {topCards.filter(c => {
                        if (activeCategory === 'All') return true;
                        const n = c.name.toLowerCase();
                        if (activeCategory === 'Airlines') return n.includes('delta') || n.includes('united') || n.includes('southwest') || n.includes('american airlines') || n.includes('jetblue') || n.includes('alaska');
                        if (activeCategory === 'Hotels') return n.includes('hilton') || n.includes('marriott') || n.includes('hyatt') || n.includes('wyndham') || n.includes('ihg');
                        if (activeCategory === 'Cash Back') return c.reward_program === 'Cash Back';
                        return !n.includes('delta') && !n.includes('united') && !n.includes('southwest') && !n.includes('american airlines') && !n.includes('jetblue') && !n.includes('alaska') && !n.includes('hilton') && !n.includes('marriott') && !n.includes('hyatt') && !n.includes('wyndham') && !n.includes('ihg') && c.reward_program !== 'Cash Back';
                      }).length > 3 && (
                  <motion.div layout className="pt-6 flex justify-center mt-8">
                    <button 
                      onClick={() => setShowAllCards(!showAllCards)}
                      className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full text-sm font-bold border border-white/10 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02]"
                    >
                      {showAllCards ? "Show Top 3 Optimal Matches Only" : `View Top ${Math.min(topCards.filter(c => {
                        if (activeCategory === 'All') return true;
                        if (activeCategory === 'Airlines') return c.name.toLowerCase().match(/delta|united|southwest|american airlines|jetblue|alaska/);
                        if (activeCategory === 'Hotels') return c.name.toLowerCase().match(/hilton|marriott|hyatt|wyndham|ihg/);
                        if (activeCategory === 'Cash Back') return c.reward_program === 'Cash Back';
                        return !c.name.toLowerCase().match(/delta|united|southwest|american airlines|jetblue|alaska|hilton|marriott|hyatt|wyndham|ihg/) && c.reward_program !== 'Cash Back';
                      }).length, 10)} Ranked Cards`}
                    </button>
                  </motion.div>
                )}
                
                {topCards.filter(c => {
                        if (activeCategory === 'All') return true;
                        const n = c.name.toLowerCase();
                        if (activeCategory === 'Airlines') return n.includes('delta') || n.includes('united') || n.includes('southwest') || n.includes('american airlines') || n.includes('jetblue') || n.includes('alaska');
                        if (activeCategory === 'Hotels') return n.includes('hilton') || n.includes('marriott') || n.includes('hyatt') || n.includes('wyndham') || n.includes('ihg');
                        if (activeCategory === 'Cash Back') return c.reward_program === 'Cash Back';
                        return !n.includes('delta') && !n.includes('united') && !n.includes('southwest') && !n.includes('american airlines') && !n.includes('jetblue') && !n.includes('alaska') && !n.includes('hilton') && !n.includes('marriott') && !n.includes('hyatt') && !n.includes('wyndham') && !n.includes('ihg') && c.reward_program !== 'Cash Back';
                      }).length === 0 && topCards.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-white/5 rounded-3xl p-10 text-center shadow-xl mt-8">
                    <p className="text-slate-400">No {activeCategory} cards fit your strict fiduciary criteria.</p>
                  </motion.div>
                )}
                </>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}

// ----------------------------------------------------
// Navigation Component
// ----------------------------------------------------
function WizardNav({ onBack, onNext, nextLabel = "Next Step" }: { onBack: () => void, onNext: () => void, nextLabel?: string }) {
  return (
    <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/10">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white font-bold px-4 py-2 rounded-lg transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <button onClick={onNext} className="group flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-3 rounded-full transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20">
        {nextLabel} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}

// ----------------------------------------------------
// VIRTUAL CSS CREDIT CARD GRAPHIC
// ----------------------------------------------------
function VirtualCard({ name, issuer, network }: { name: string, issuer: string, network: string }) {
  let gradient = 'from-slate-800 to-slate-900 border-white/10'; 
  const lowerName = name.toLowerCase();
  
  if (lowerName.includes('sapphire reserve')) gradient = 'from-blue-900 via-indigo-950 to-blue-950 border-blue-500/30 ring-blue-500/20';
  else if (lowerName.includes('sapphire preferred')) gradient = 'from-blue-700 via-blue-800 to-blue-900 border-blue-400/30';
  else if (lowerName.includes('gold')) gradient = 'from-yellow-100 via-yellow-300 to-yellow-600 text-yellow-900 border-yellow-400/50 shadow-[0_0_20px_rgba(234,179,8,0.2)]';
  else if (lowerName.includes('platinum')) gradient = 'from-slate-200 via-slate-300 to-slate-400 text-slate-800 border-slate-400/50 shadow-[0_0_20px_rgba(148,163,184,0.3)]';
  else if (lowerName.includes('venture x')) gradient = 'from-slate-900 via-slate-800 to-cyan-950 border-cyan-500/30';
  else if (lowerName.includes('savor')) gradient = 'from-orange-800 via-red-900 to-slate-900 border-orange-500/30';
  else if (issuer === 'Chase') gradient = 'from-blue-800 to-blue-950 border-blue-500/30';
  else if (issuer === 'American Express') gradient = 'from-slate-700 to-slate-900 border-slate-500/30';
  else if (issuer === 'Capital One') gradient = 'from-red-900 to-slate-900 border-red-500/30';
  else if (issuer === 'Citi') gradient = 'from-sky-700 to-blue-900 border-sky-500/30';

  const isLight = lowerName.includes('gold') || lowerName.includes('platinum');
  const textColor = isLight ? 'text-slate-800' : 'text-slate-100';

  return (
    <div className={`w-full max-w-[280px] aspect-[1.58/1] rounded-2xl bg-gradient-to-br ${gradient} p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between border ring-1 shrink-0 group-hover:scale-[1.02] transition-transform duration-500 mx-auto md:mx-0`}>
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className={`flex justify-between items-start relative z-10 ${textColor}`}>
        <p className="font-bold tracking-widest text-[10px] opacity-90 uppercase">{issuer}</p>
        <svg className={`w-5 h-5 opacity-70 ${textColor}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
           <path strokeLinecap="round" strokeLinejoin="round" d="M8.286 3.407A11.956 11.956 0 0 1 12 2A11.956 11.956 0 0 1 15.714 3.407M5 7.424A9.973 9.973 0 0 1 12 5C14.17 5 16.18 5.69 17.657 6.848M1.69 11.455c1.467-2.3 3.844-3.955 6.596-3.955 2.752 0 5.13 1.655 6.596 3.955m1.564 3.018A4.974 4.974 0 0 0 12 11c-1.38 0-2.63.56-3.536 1.464"/>
        </svg>
      </div>
      <div className="relative z-10">
        <div className="w-11 h-8 bg-gradient-to-br from-yellow-200 to-yellow-500 rounded-md border border-yellow-600/50 opacity-90 overflow-hidden relative shadow-sm">
           <div className="absolute top-1/2 left-0 w-full h-[1px] bg-yellow-600/40" />
           <div className="absolute top-0 left-[35%] w-[1px] h-full bg-yellow-600/40" />
           <div className="absolute top-0 right-[35%] w-[1px] h-full bg-yellow-600/40" />
        </div>
      </div>
      <div className={`flex justify-between items-end relative z-10 ${textColor}`}>
        <p className="font-extrabold text-sm leading-tight w-3/4 tracking-wide drop-shadow-sm">{name}</p>
        <p className="font-black text-xs opacity-60 italic tracking-tighter uppercase">{network}</p>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Minimalistic Glass Slider + Input Component
// ----------------------------------------------------
function SliderInput({ name, label, icon, value, max, onChange, onInputChange }: any) {
  return (
    <div className="group">
      <div className="flex justify-between items-end mb-3">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">
          {icon} {label}
        </label>
        <div className="flex items-center gap-1.5 focus-within:ring-2 ring-emerald-500/50 rounded-lg p-0.5 transition-all">
          <span className="text-emerald-500 font-bold ml-2">$</span>
          <input 
            type="number"
            value={value}
            onChange={onInputChange}
            className="w-16 bg-slate-950 border border-white/10 rounded-md px-2 py-1 text-white font-mono text-sm outline-none text-right"
          />
          <span className="text-xs text-slate-500 mr-2">/mo</span>
        </div>
      </div>
      <div className="relative pt-1">
        <input
          type="range"
          name={name}
          min="0"
          max={max}
          step="50"
          value={value}
          onChange={onChange}
          className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-emerald-500/50 accent-emerald-500 transition-all hover:h-2"
        />
      </div>
    </div>
  );
}
