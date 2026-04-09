import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Play, CheckCircle, XCircle, Download } from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { useGameStore } from '../../store/gameStore';
import { callAI, generateImage, generateVideo } from '../../services/aiService';
import { Logger } from '../../utils/logger';

interface TestResult {
  latency: number;
  statusCode: number | string;
  isSuccess: boolean;
}

interface ApiTestSummary {
  type: 'text' | 'image' | 'video';
  results: TestResult[];
  average: number;
  max: number;
  min: number;
  successRate: number;
}

export function ApiSpeedTest() {
  const { apiSettings } = useSettingsStore();
  const gameState = useGameStore(state => state.gameState);
  const [isOpen, setIsOpen] = useState(false);
  const [loops, setLoops] = useState(5);
  const [isTesting, setIsTesting] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number; currentType: string }>({ current: 0, total: 0, currentType: '' });
  const [summaries, setSummaries] = useState<ApiTestSummary[]>([]);

  const runTest = async () => {
    setIsTesting(true);
    setSummaries([]);
    const totalRequests = loops * 3;
    setProgress({ current: 0, total: totalRequests, currentType: 'Starting...' });

    const batchId = `batch_${Date.now()}`;
    const newSummaries: ApiTestSummary[] = [];

    const apis: Array<{ type: 'text' | 'image' | 'video'; modelName: string; fn: () => Promise<any> }> = [
      {
        type: 'text',
        modelName: apiSettings.model || 'gemini-3-flash-preview',
        fn: async () => {
          const start = Date.now();
          try {
            const res = await callAI(apiSettings, [{ id: 'test', role: 'user', content: 'Reply with "OK"', timestamp: Date.now() }], 'You are a helpful assistant.');
            const latency = Date.now() - start;
            const isSuccess = !res.startsWith('Error:');
            return { latency, statusCode: isSuccess ? 200 : 500, isSuccess };
          } catch (e: any) {
            return { latency: Date.now() - start, statusCode: e.status || 500, isSuccess: false };
          }
        }
      },
      {
        type: 'image',
        modelName: apiSettings.imageModel || 'gemini-2.5-flash-image',
        fn: async () => {
          const start = Date.now();
          try {
            const res = await generateImage(apiSettings, 'A simple red square');
            const latency = Date.now() - start;
            const isSuccess = res !== null;
            return { latency, statusCode: isSuccess ? 200 : 500, isSuccess };
          } catch (e: any) {
            return { latency: Date.now() - start, statusCode: e.status || 500, isSuccess: false };
          }
        }
      },
      {
        type: 'video',
        modelName: 'doubao-seedance-1-0-pro-fast-251015',
        fn: async () => {
          const start = Date.now();
          try {
            const res = await generateVideo(apiSettings, 'A simple red square moving', undefined, 3);
            const latency = Date.now() - start;
            const isSuccess = res !== null;
            return { latency, statusCode: isSuccess ? 200 : 500, isSuccess };
          } catch (e: any) {
            return { latency: Date.now() - start, statusCode: e.status || 500, isSuccess: false };
          }
        }
      }
    ];

    let currentProgress = 0;

    for (const api of apis) {
      setProgress(p => ({ ...p, currentType: api.type }));
      const results: TestResult[] = [];
      
      // Run sequentially to avoid rate limits
      for (let i = 0; i < loops; i++) {
        const result = await api.fn();
        results.push(result);
        currentProgress++;
        setProgress(p => ({ ...p, current: currentProgress }));
      }

      const successfulResults = results.filter(r => r.isSuccess);
      const latencies = successfulResults.map(r => r.latency);
      
      const summary: ApiTestSummary = {
        type: api.type,
        results,
        average: latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0,
        max: latencies.length > 0 ? Math.max(...latencies) : 0,
        min: latencies.length > 0 ? Math.min(...latencies) : 0,
        successRate: (successfulResults.length / loops) * 100
      };
      
      newSummaries.push(summary);

      // Log to backend
      await Logger.logTest({
        batchId,
        apiType: api.type,
        modelName: api.modelName,
        requestCount: loops,
        latencies,
        stats: {
          average: summary.average,
          max: summary.max,
          min: summary.min,
          successRate: summary.successRate
        },
        details: results
      });
    }

    setSummaries(newSummaries);
    setIsTesting(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full py-2 mt-4 bg-black/40 border border-[#d4b595]/30 hover:bg-[#d4b595]/20 text-[#d4b595]/80 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
      >
        <Activity size={16} />
        {gameState.language === 'zh' ? '测试响应速度 (API Speed Test)' : 'Test Response Speed'}
      </button>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="w-full mt-4 p-4 bg-black/60 border border-[#d4b595]/40 rounded-xl space-y-4"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-[#f5e6d3] flex items-center gap-2">
          <Activity size={16} />
          {gameState.language === 'zh' ? 'API 响应速度测试' : 'API Speed Test'}
        </h3>
        <button onClick={() => setIsOpen(false)} className="text-[#d4b595]/60 hover:text-[#f5e6d3]">
          &times;
        </button>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-xs text-[#d4b595]/80">
          {gameState.language === 'zh' ? '循环次数:' : 'Loops:'}
        </label>
        <input 
          type="number" 
          min="1" 
          max="50" 
          value={loops}
          onChange={(e) => setLoops(parseInt(e.target.value) || 1)}
          disabled={isTesting}
          className="w-20 bg-black/40 border border-[#d4b595]/30 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#f5e6d3]"
        />
        <button 
          onClick={runTest}
          disabled={isTesting}
          className="flex-1 py-1.5 bg-[#d4b595]/20 hover:bg-[#d4b595]/40 text-[#f5e6d3] rounded text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isTesting ? (
            <span className="animate-pulse">
              {gameState.language === 'zh' ? `测试中 (${progress.current}/${progress.total}) - ${progress.currentType}` : `Testing (${progress.current}/${progress.total}) - ${progress.currentType}`}
            </span>
          ) : (
            <>
              <Play size={14} />
              {gameState.language === 'zh' ? '开始测试' : 'Start Test'}
            </>
          )}
        </button>
      </div>

      <div className="flex gap-2 mt-2">
        <a 
          href="/api/logs/download/interaction" 
          target="_blank" 
          rel="noreferrer"
          className="flex-1 py-1.5 bg-black/40 border border-[#d4b595]/30 hover:bg-[#d4b595]/20 text-[#d4b595]/80 rounded text-xs transition-all flex items-center justify-center gap-1"
        >
          <Download size={12} />
          {gameState.language === 'zh' ? '下载交互日志' : 'Download Interaction Logs'}
        </a>
        <a 
          href="/api/logs/download/test" 
          target="_blank" 
          rel="noreferrer"
          className="flex-1 py-1.5 bg-black/40 border border-[#d4b595]/30 hover:bg-[#d4b595]/20 text-[#d4b595]/80 rounded text-xs transition-all flex items-center justify-center gap-1"
        >
          <Download size={12} />
          {gameState.language === 'zh' ? '下载测试日志' : 'Download Test Logs'}
        </a>
      </div>

      {summaries.length > 0 && (
        <div className="space-y-3 mt-4">
          {summaries.map(s => (
            <div key={s.type} className="bg-black/40 p-3 rounded border border-[#d4b595]/20">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-[#f5e6d3] uppercase text-xs">{s.type} API</span>
                <span className={`text-xs font-bold ${s.successRate === 100 ? 'text-green-400' : s.successRate > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {s.successRate.toFixed(1)}% Success
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-[#d4b595]/80">
                <div>Avg: {s.average > 0 ? `${Math.round(s.average)}ms` : '-'}</div>
                <div>Min: {s.min > 0 ? `${Math.round(s.min)}ms` : '-'}</div>
                <div>Max: {s.max > 0 ? `${Math.round(s.max)}ms` : '-'}</div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {s.results.map((r, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-4 rounded-sm flex items-center justify-center ${r.isSuccess ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                    title={`Latency: ${r.latency}ms, Status: ${r.statusCode}`}
                  >
                    {r.isSuccess ? <CheckCircle size={10} /> : <XCircle size={10} />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
