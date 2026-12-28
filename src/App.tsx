import React, { useEffect, useState } from 'react';
import { Topbar } from './components/Topbar';
import { TerminalSection } from './components/TerminalSection';
import { Dashboard } from './components/Dashboard';
import { QuantumAlignmentScore } from './components/QuantumAlignmentScore';
import { QuantumAlignment30DayTrend } from './components/QuantumAlignment30DayTrend';
import { QuantumHealthPassport } from './components/QuantumHealthPassport';
import { SacredQuestEngine } from './components/SacredQuestEngine';
import { QuantumBiofeedbackLab } from './components/QuantumBiofeedbackLab';
import { QuantumForceCorrelationGraph } from './components/QuantumForceCorrelationGraph';
import { QuantumFieldResonator } from './components/QuantumFieldResonator';
import { QuantumFrequencyMapping } from './components/QuantumFrequencyMapping';
import { SolfeggioSoundStudio } from './components/SolfeggioSoundStudio';
import { SacredExpeditions } from './components/SacredExpeditions';
import { QuantumTreeOfLife } from './components/QuantumTreeOfLife';
import { QuantumGeneKeysIChing } from './components/QuantumGeneKeysIChing';
import { QuantumAlchemyAndAltar } from './components/QuantumAlchemyAndAltar';
import { QuantumMastermindAndFieldBroadcast } from './components/QuantumMastermindAndFieldBroadcast';
import { QuantumArchiveVault } from './components/QuantumArchiveVault';
import { QuantumLogs } from './components/QuantumLogs';
import { ActOneMachine } from './components/ActOneMachine';
import { ActTwoCodes } from './components/ActTwoCodes';
import { DailyAffirmation } from './components/DailyAffirmation';
import { QuantumGratitude } from './components/QuantumGratitude';
import { BreathingSection } from './components/BreathingSection';
import { BioacousticSoundLab } from './components/BioacousticSoundLab';
import { DailyBridgeAndMonthGoal } from './components/DailyBridgeAndMonthGoal';
import { HumanDesignAndGeneKeys } from './components/HumanDesignAndGeneKeys';
import { ArchetypeAndAvatar } from './components/ArchetypeAndAvatar';
import { VedicMacCards } from './components/VedicMacCards';
import { QuantumOracleAndDreamSynchronicities } from './components/QuantumOracleAndDreamSynchronicities';
import { QuantumJournal } from './components/QuantumJournal';
import { QuantumCommunity } from './components/QuantumCommunity';
import { QuantumHabits } from './components/QuantumHabits';
import { StateVectorAndCourse } from './components/StateVectorAndCourse';
import { ReferralHub } from './components/ReferralHub';
import { AiMentorSection } from './components/AiMentorSection';
import { ActThreeSelf } from './components/ActThreeSelf';
import { ActFourField } from './components/ActFourField';
import { ActFiveRhythms } from './components/ActFiveRhythms';
import { OmegaMatrixEngine } from './components/OmegaMatrixEngine';
import { DepthPsychologyStudio } from './components/DepthPsychologyStudio';
import { CircadianBiohackingHub } from './components/CircadianBiohackingHub';
import { SacredTypologyNexus } from './components/SacredTypologyNexus';
import { QuantumAvatarAndCoherenceRaids } from './components/QuantumAvatarAndCoherenceRaids';
import { VoiceAiCoachAndMentors } from './components/VoiceAiCoachAndMentors';
import { QuantumHemiSyncEngine } from './components/QuantumHemiSyncEngine';
import { MeditationSequencer } from './components/MeditationSequencer';
import { CoherenceFieldVisualizer } from './components/CoherenceFieldVisualizer';
import { HemiSyncFrequencyVisualizer } from './components/HemiSyncFrequencyVisualizer';
import { SpatialAudioAndExporter } from './components/SpatialAudioAndExporter';
import { WebcamHeartRateScanner } from './components/WebcamHeartRateScanner';
import { QuantumAudioLayer } from './components/QuantumAudioLayer';
import { QuantumFieldAnalysis } from './components/QuantumFieldAnalysis';
import { QuantumSkillTree } from './components/QuantumSkillTree';
import { QuantumOracleTarot } from './components/QuantumOracleTarot';
import { HemiSyncLibrary } from './components/HemiSyncLibrary';
import { HemiSyncAnalyticsDashboard } from './components/HemiSyncAnalyticsDashboard';
import { NeuroModulationJournal } from './components/NeuroModulationJournal';
import { HemiSyncStreakTracker } from './components/HemiSyncStreakTracker';
import { HemiSyncCoherenceArena } from './components/HemiSyncCoherenceArena';
import { QuantumSocialFeed } from './components/QuantumSocialFeed';
import { GlobalAudioPersistentPlayer } from './components/GlobalAudioPersistentPlayer';
import { QuantumCommandPalette } from './components/QuantumCommandPalette';
import { ThemeAndGlowManager } from './components/hemisync/ThemeAndGlowManager';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { PaymentModal } from './components/PaymentModal';
import { initQuantumApp } from './quantumInit';

export const App: React.FC = () => {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  useEffect(() => {
    initQuantumApp();

    const handleOpenPayment = () => setIsPaymentOpen(true);
    window.addEventListener('quantum:openPayment', handleOpenPayment);
    return () => {
      window.removeEventListener('quantum:openPayment', handleOpenPayment);
    };
  }, []);

  return (
    <div id="quantumApp" className="app-root max-w-full overflow-x-hidden w-full relative">
      <Topbar />

      <main id="mainContent" role="main" className="max-w-full overflow-x-hidden w-full break-words hyphens-auto">
        <TerminalSection />
        <Dashboard />
        <QuantumAlignmentScore />
        <QuantumAlignment30DayTrend />
        <QuantumHealthPassport />
        <QuantumBiofeedbackLab />
        <QuantumForceCorrelationGraph />
        <SacredQuestEngine />
        <SacredExpeditions />
        <QuantumTreeOfLife />
        <QuantumFieldResonator />
        <QuantumFrequencyMapping />
        <SolfeggioSoundStudio />
        <QuantumGeneKeysIChing />
        <QuantumAlchemyAndAltar />
        <QuantumMastermindAndFieldBroadcast />
        <QuantumArchiveVault />
        <QuantumLogs />
        <ActOneMachine />
        <ActTwoCodes />
        <DailyAffirmation />
        <QuantumGratitude />
        <ReferralHub onOpenPayment={() => setIsPaymentOpen(true)} />
        <BreathingSection />
        <BioacousticSoundLab />
        <DailyBridgeAndMonthGoal />
        <HumanDesignAndGeneKeys />
        <ArchetypeAndAvatar />
        <VedicMacCards />
        <QuantumOracleAndDreamSynchronicities />
        <QuantumJournal />
        <QuantumCommunity />
        <QuantumHabits />
        <StateVectorAndCourse onOpenPayment={() => setIsPaymentOpen(true)} />
        <AiMentorSection />
        <ActThreeSelf />
        <ActFourField />
        <ActFiveRhythms />
        <OmegaMatrixEngine />

        {/* --- Quantum Hemi-Sync Neuro-Modulation Engine, Automated Meditation Sequencer, Coherence Field D3 Visualizer, D3 Hemi-Sync Frequency Visualizer, 8D Spatial Audio, Webcam PPG, Quantum Audio Layer, Skill Tree, Oracle, Real-Time Field Analysis, Audio Library, Journal, Streak Tracker & Coherence Arena --- */}
        <QuantumHemiSyncEngine />
        <MeditationSequencer />
        <CoherenceFieldVisualizer />
        <HemiSyncFrequencyVisualizer />
        <SpatialAudioAndExporter />
        <WebcamHeartRateScanner />
        <QuantumAudioLayer />
        <QuantumFieldAnalysis />
        <QuantumSkillTree />
        <QuantumOracleTarot />
        <HemiSyncLibrary />
        <HemiSyncAnalyticsDashboard />
        <NeuroModulationJournal />
        <HemiSyncStreakTracker />
        <HemiSyncCoherenceArena />
        <QuantumSocialFeed />

        {/* --- Advanced Process Work & Self-Development Modules --- */}
        <DepthPsychologyStudio />
        <CircadianBiohackingHub />
        <SacredTypologyNexus />
        <QuantumAvatarAndCoherenceRaids />
        <VoiceAiCoachAndMentors />
      </main>

      <Footer />
      <Modals />
      <PaymentModal isOpen={isPaymentOpen} onClose={() => setIsPaymentOpen(false)} />
      <ThemeAndGlowManager />
      <GlobalAudioPersistentPlayer />
      <QuantumCommandPalette />
    </div>
  );
};

export default App;
