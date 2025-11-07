/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { create } from 'zustand';
import { itineraryPlannerTools } from './tools/itinerary-planner';

export type Template = 'itinerary-planner';

const toolsets: Record<Template, FunctionCall[]> = {
  'itinerary-planner': itineraryPlannerTools,
};

import {
  promptsByLang,
} from './constants.ts';

import { DEFAULT_LIVE_API_MODEL, DEFAULT_VOICE } from './constants';
import {
  GenerateContentResponse,
  FunctionResponse,
  FunctionResponseScheduling,
  LiveServerToolCall,
  GroundingChunk,
} from '@google/genai';
import { Map3DCameraProps } from '@/components/map-3d';

/**
 * Localization
 */
export const translations = {
  en: {
    // PopUp
    welcomeTitle: 'Welcome to the Interactive Day Planner',
    welcomeDesc1: 'This interactive demo highlights Gemini and Grounding with Google Maps\' ability to engage in real-time, voice-driven conversations.',
    welcomeDesc2: 'Plan a day trip using natural language and experience how Gemini leverages Google Maps to deliver accurate, up-to-the-minute information.',
    getStarted: 'To get started:',
    step1: 'Press the Play button to start the conversation.',
    step2: 'Speak naturally to plan your trip. Try saying, "Let\'s plan a trip to Chicago."',
    step3: 'Watch as the map dynamically updates with locations from your itinerary.',
    step4: 'Alternatively, type your requests into the message box.',
    step5: 'Click the Settings icon to customize the AI\'s voice and behavior.',
    gotItButton: 'Got It, Let\'s Plan!',

    // ControlTray
    unmuteMic: 'Unmute microphone',
    muteMic: 'Mute microphone',
    stopStreaming: 'Stop streaming',
    startStreaming: 'Start streaming',
    audioOn: 'Audio output on',
    audioOff: 'Audio output off',
    muteAudio: 'Mute audio output',
    unmuteAudio: 'Unmute audio output',
    toggleText: 'Toggle text input',
    promptPlaceholder: 'Type a message...',
    promptPlaceholderDisabled: 'Connect to start typing...',
    sendMessage: 'Send message',
    settings: 'Settings',

    // Sidebar
    sidebarTitle: 'Settings',
    persona: 'Persona',
    systemPrompt: 'System Prompt',
    systemPromptPlaceholder: 'Describe the role and personality of the AI...',
    model: 'Model',
    voice: 'Voice',
    showSystemMessages: 'Show system messages',
    exportLogs: 'Export session logs',
    resetSession: 'Reset session logs',
    language: 'Language',

    // ErrorScreen
    errorTitle: '💔',
    errorMessage: 'Something went wrong. Please try again.',
    quotaError: 'Gemini Live API in AI Studio has a limited free quota each day. Come back tomorrow to continue.',
    closeButton: 'Close',

    // StreamingConsole
    callingTool: 'Calling tool...',

    // use-live-api
    sessionEnded: "Session ended. Press 'Play' to start a new session.",

    // tool-registry
    geoServiceUnavailable: 'Geocoding service is not available.',
    geoCouldNotFind: (location: string) => `Could not find a location for "${location}".`,
    geoError: (location: string) => `There was an error trying to find the location for "${location}". See browser console for details.`,
    invalidArgs: 'Invalid arguments for frameEstablishingShot. You must provide either a `geocode` string or numeric `lat` and `lng` values.',
    invalidLocations: 'Could not find any valid locations to frame.',
    elevationUnavailable: 'Elevation library is not available.',
    framedLocations: (count: number) => `Framed ${count} locations on the map.`,
    framedAndAddedMarkers: (count: number) => `Framed and added markers for ${count} locations.`,
    
    // Scavenger hunt unlock message
    scavengerHuntUnlock: "You've unlocked Scavenger Hunt mode!.",
  },
  'zh-TW': {
    // PopUp
    welcomeTitle: '歡迎來到互動式一日遊規劃工具',
    welcomeDesc1: '這個互動式示範展示了 Gemini 和 Google 地圖 Grounding 功能，能夠進行即時的語音對話。',
    welcomeDesc2: '使用自然語言規劃一日遊，體驗 Gemini 如何利用 Google 地圖提供準確、即時的資訊。',
    getStarted: '開始使用：',
    step1: '按下播放按鈕開始對話。',
    step2: '自然地說出您的旅遊計畫。試著說：「我們來規劃一趟芝加哥之旅。」',
    step3: '觀看地圖根據您的行程動態更新地點。',
    step4: '或者，您也可以在訊息框中輸入您的要求。',
    step5: '點擊「設定」圖示來自訂 AI 的語音和行為。',
    gotItButton: '好的，開始規劃！',

    // ControlTray
    unmuteMic: '取消麥克風靜音',
    muteMic: '麥克風靜音',
    stopStreaming: '停止串流',
    startStreaming: '開始串流',
    audioOn: '音訊輸出開啟',
    audioOff: '音訊輸出關閉',
    muteAudio: '關閉音訊輸出',
    unmuteAudio: '開啟音訊輸出',
    toggleText: '切換文字輸入',
    promptPlaceholder: '輸入訊息...',
    promptPlaceholderDisabled: '連接後開始輸入...',
    sendMessage: '傳送訊息',
    settings: '設定',

    // Sidebar
    sidebarTitle: '設定',
    persona: '角色',
    systemPrompt: '系統提示',
    systemPromptPlaceholder: '描述 AI 的角色和個性...',
    model: '模型',
    voice: '語音',
    showSystemMessages: '顯示系統訊息',
    exportLogs: '匯出工作階段記錄',
    resetSession: '重設工作階段記錄',
    language: '語言',

    // ErrorScreen
    errorTitle: '💔',
    errorMessage: '發生錯誤，請再試一次。',
    quotaError: 'AI Studio 中的 Gemini Live API 每日免費配額有限。請明天再來繼續。',
    closeButton: '關閉',

    // StreamingConsole
    callingTool: '正在呼叫工具...',

    // use-live-api
    sessionEnded: "工作階段已結束。按 '播放' 開始新工作階段。",

    // tool-registry
    geoServiceUnavailable: '地理編碼服務不可用。',
    geoCouldNotFind: (location: string) => `找不到 "${location}" 的位置。`,
    geoError: (location: string) => `嘗試尋找 "${location}" 的位置時發生錯誤。請查看瀏覽器主控台以獲取詳細資訊。`,
    invalidArgs: 'frameEstablishingShot 的參數無效。您必須提供 `geocode` 字串或數字 `lat` 和 `lng` 值。',
    invalidLocations: '找不到任何有效的地點來框選。',
    elevationUnavailable: '海拔庫不可用。',
    framedLocations: (count: number) => `已在地圖上框選 ${count} 個地點。`,
    framedAndAddedMarkers: (count: number) => `已為 ${count} 個地點加上標記並框選。`,

    // Scavenger hunt unlock message
    scavengerHuntUnlock: '您已解鎖尋寶遊戲模式！',
  }
};

type Language = keyof typeof translations;

type TranslationKey = keyof (typeof translations)['en'];

export const useLocalizationStore = create<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, ...args: any[]) => string;
}>(set => ({
  language: 'en',
  setLanguage: (lang: Language) => {
    set({ language: lang });
    const { isEasterEggMode, activePersona, setSystemPrompt } = useSettings.getState();

    let promptKey: keyof typeof promptsByLang.en = 'SYSTEM_INSTRUCTIONS';
    if (isEasterEggMode && personas[activePersona]) {
      promptKey = personas[activePersona].promptKey;
    }
    setSystemPrompt(promptsByLang[lang][promptKey]);
  },
  t: (key: TranslationKey, ...args: any[]) => {
    const lang = useLocalizationStore.getState().language;
    const translation = translations[lang][key] || translations['en'][key];
    if (typeof translation === 'function') {
      return (translation as (...args: any[]) => string)(...args);
    }
    return translation as string;
  }
}));

/**
 * Personas
 */
export const SCAVENGER_HUNT_PERSONA =
  'ClueMaster Cory, the Scavenger Hunt Creator';

export const TAIPEI_TOUR_GUIDE_PERSONA = 'Taipei Explorer, the City Guide';

export const personas: Record<string, { promptKey: keyof typeof promptsByLang.en, voice: string }> = {
  [SCAVENGER_HUNT_PERSONA]: {
    promptKey: 'SCAVENGER_HUNT_PROMPT',
    voice: 'Puck',
  },
  [TAIPEI_TOUR_GUIDE_PERSONA]: {
    promptKey: 'TAIPEI_TOUR_GUIDE_PROMPT',
    voice: 'Leda',
  },
};

/**
 * Settings
 */
export const useSettings = create<{
  systemPrompt: string;
  model: string;
  voice: string;
  isEasterEggMode: boolean;
  activePersona: string;
  setSystemPrompt: (prompt: string) => void;
  setModel: (model: string) => void;
  setVoice: (voice: string) => void;
  setPersona: (persona: string) => void;
  activateEasterEggMode: () => void;
}>(set => ({
  systemPrompt: promptsByLang['en'].SYSTEM_INSTRUCTIONS,
  model: DEFAULT_LIVE_API_MODEL,
  voice: DEFAULT_VOICE,
  isEasterEggMode: false,
  activePersona: SCAVENGER_HUNT_PERSONA,
  setSystemPrompt: prompt => set({ systemPrompt: prompt }),
  setModel: model => set({ model }),
  setVoice: voice => set({ voice }),
  setPersona: (persona: string) => {
    if (personas[persona]) {
      const lang = useLocalizationStore.getState().language;
      const { promptKey, voice } = personas[persona];
      set({
        activePersona: persona,
        systemPrompt: promptsByLang[lang][promptKey],
        voice: voice,
      });
    }
  },
  activateEasterEggMode: () => {
    set(state => {
      if (!state.isEasterEggMode) {
        const persona = SCAVENGER_HUNT_PERSONA;
        const lang = useLocalizationStore.getState().language;
        const { promptKey, voice } = personas[persona];
        return {
          isEasterEggMode: true,
          activePersona: persona,
          systemPrompt: promptsByLang[lang][promptKey],
          voice: voice,
          model: 'gemini-live-2.5-flash-preview', // gemini-2.5-flash-preview-native-audio-dialog
        };
      }
      return {};
    });
  },
}));

/**
 * UI
 */
export const useUI = create<{
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  showSystemMessages: boolean;
  toggleShowSystemMessages: () => void;
}>(set => ({
  isSidebarOpen: false,
  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
  showSystemMessages: false,
  toggleShowSystemMessages: () =>
    set(state => ({ showSystemMessages: !state.showSystemMessages })),
}));

/**
 * Tools
 */
export interface FunctionCall {
  name: string;
  description?: string;
  parameters?: any;
  isEnabled: boolean;
  scheduling?: FunctionResponseScheduling;
}



export const useTools = create<{
  tools: FunctionCall[];
  template: Template;
  setTemplate: (template: Template) => void;
}>(set => ({
  tools: itineraryPlannerTools,
  template: 'itinerary-planner',
  setTemplate: (template: Template) => {
    set({ tools: toolsets[template], template });
    const lang = useLocalizationStore.getState().language;
    useSettings.getState().setSystemPrompt(promptsByLang[lang].SYSTEM_INSTRUCTIONS);
  },
}));

/**
 * Logs
 */
export interface LiveClientToolResponse {
  functionResponses?: FunctionResponse[];
}
// FIX: Update GroundingChunk to match the type from @google/genai, where uri and title are optional.
// export interface GroundingChunk {
//   web?: {
//     uri?: string;
//     title?: string;
//   };
//   maps?: {
//     uri?: string;
//     title?: string;
//     placeId: string;
//     placeAnswerSources?: any;
//   };
// }

export interface ConversationTurn {
  timestamp: Date;
  role: 'user' | 'agent' | 'system';
  text: string;
  isFinal: boolean;
  toolUseRequest?: LiveServerToolCall;
  toolUseResponse?: LiveClientToolResponse;
  groundingChunks?: GroundingChunk[];
  toolResponse?: GenerateContentResponse;
}

export const useLogStore = create<{
  turns: ConversationTurn[];
  isAwaitingFunctionResponse: boolean;
  addTurn: (turn: Omit<ConversationTurn, 'timestamp'>) => void;
  updateLastTurn: (update: Partial<ConversationTurn>) => void;
  mergeIntoLastAgentTurn: (
    update: Omit<ConversationTurn, 'timestamp' | 'role'>,
  ) => void;
  clearTurns: () => void;
  setIsAwaitingFunctionResponse: (isAwaiting: boolean) => void;
}>((set, get) => ({
  turns: [],
  isAwaitingFunctionResponse: false,
  addTurn: (turn: Omit<ConversationTurn, 'timestamp'>) =>
    set(state => ({
      turns: [...state.turns, { ...turn, timestamp: new Date() }],
    })),
  updateLastTurn: (update: Partial<Omit<ConversationTurn, 'timestamp'>>) => {
    set(state => {
      if (state.turns.length === 0) {
        return state;
      }
      const newTurns = [...state.turns];
      const lastTurn = { ...newTurns[newTurns.length - 1], ...update };
      newTurns[newTurns.length - 1] = lastTurn;
      return { turns: newTurns };
    });
  },
  mergeIntoLastAgentTurn: (
    update: Omit<ConversationTurn, 'timestamp' | 'role'>,
  ) => {
    set(state => {
      const turns = state.turns;
      const lastAgentTurnIndex = turns.map(t => t.role).lastIndexOf('agent');

      if (lastAgentTurnIndex === -1) {
        // Fallback: add a new turn.
        return {
          turns: [
            ...turns,
            { ...update, role: 'agent', timestamp: new Date() } as ConversationTurn,
          ],
        };
      }

      const lastAgentTurn = turns[lastAgentTurnIndex];
      const mergedTurn: ConversationTurn = {
        ...lastAgentTurn,
        text: lastAgentTurn.text + (update.text || ''),
        isFinal: update.isFinal,
        groundingChunks: [
          ...(lastAgentTurn.groundingChunks || []),
          ...(update.groundingChunks || []),
        ],
        toolResponse: update.toolResponse || lastAgentTurn.toolResponse,
      };

      // Rebuild the turns array, replacing the old agent turn.
      const newTurns = [...turns];
      newTurns[lastAgentTurnIndex] = mergedTurn;


      return { turns: newTurns };
    });
  },
  clearTurns: () => set({ turns: [] }),
  setIsAwaitingFunctionResponse: isAwaiting =>
    set({ isAwaitingFunctionResponse: isAwaiting }),
}));

/**
 * Map Entities
 */
export interface MapMarker {
  position: {
    lat: number;
    lng: number;
    altitude: number;
  };
  label: string;
  showLabel: boolean;
}

export const useMapStore = create<{
  markers: MapMarker[];
  cameraTarget: Map3DCameraProps | null;
  preventAutoFrame: boolean;
  setMarkers: (markers: MapMarker[]) => void;
  clearMarkers: () => void;
  setCameraTarget: (target: Map3DCameraProps | null) => void;
  setPreventAutoFrame: (prevent: boolean) => void;
}>(set => ({
  markers: [],
  cameraTarget: null,
  preventAutoFrame: false,
  setMarkers: markers => set({ markers }),
  clearMarkers: () => set({ markers: [] }),
  setCameraTarget: target => set({ cameraTarget: target }),
  setPreventAutoFrame: prevent => set({ preventAutoFrame: prevent }),
}));