// ============================================
// Pipeline Store (Zustand)
// ============================================
import { create } from 'zustand';
import type {
    GeminiAnalysis,
    FaultDetection,
    Recommendation,
    CADModelParams,
    SimulationResult,
} from '@app-types/index';

interface PipelineState {
    currentStep: number;
    analysisData: GeminiAnalysis | null;
    faultData: FaultDetection | null;
    recommendations: Recommendation[];
    cadModel: CADModelParams | null;
    simulationResults: SimulationResult | null;
    certificateUrl: string | null;
    reportUrl: string | null;
    isProcessing: boolean;

    setCurrentStep: (step: number) => void;
    advanceStep: () => void;
    setAnalysisData: (data: GeminiAnalysis) => void;
    setFaultData: (data: FaultDetection) => void;
    setRecommendations: (recs: Recommendation[]) => void;
    setCadModel: (model: CADModelParams) => void;
    setSimulationResults: (results: SimulationResult) => void;
    setCertificateUrl: (url: string) => void;
    setReportUrl: (url: string) => void;
    setProcessing: (processing: boolean) => void;
    resetPipeline: () => void;
}

const initialState = {
    currentStep: 0,
    analysisData: null,
    faultData: null,
    recommendations: [],
    cadModel: null,
    simulationResults: null,
    certificateUrl: null,
    reportUrl: null,
    isProcessing: false,
};

export const usePipelineStore = create<PipelineState>()((set) => ({
    ...initialState,
    setCurrentStep: (step) => set({ currentStep: step }),
    advanceStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
    setAnalysisData: (data) => set({ analysisData: data }),
    setFaultData: (data) => set({ faultData: data }),
    setRecommendations: (recs) => set({ recommendations: recs }),
    setCadModel: (model) => set({ cadModel: model }),
    setSimulationResults: (results) => set({ simulationResults: results }),
    setCertificateUrl: (url) => set({ certificateUrl: url }),
    setReportUrl: (url) => set({ reportUrl: url }),
    setProcessing: (processing) => set({ isProcessing: processing }),
    resetPipeline: () => set(initialState),
}));
