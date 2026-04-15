import { useRef, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useUIStore } from '../store/uiStore';
import { useSettingsStore } from '../store/settingsStore';
import { callAI, generateImage, generateVideo } from '../services/aiService';
import { buildStartGamePrompt, buildActionPrompt } from '../prompts/gamePrompts';
import { GameState, StoryboardItem, Character, LocationNode, Message } from '../types';
import { UI_STRINGS } from '../constants';

export function useGameActions() {
  const { gameState, setGameState, setOptions, resetGame, reweaveGame } = useGameStore();
  const { 
    setInput, setIsLoading, setShowWarning, setActiveTab, setSetupStep, 
    setIsGlitching, setIsConducting, setIsGeneratingImage, addNotification,
    resetUI, setVideoUrl
  } = useUIStore();
  const { apiSettings } = useSettingsStore();

  const chatEndRef = useRef<HTMLDivElement>(null);
  const prevHpRef = useRef(100);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sessionRef = useRef(0);
  const turnSequenceRef = useRef(0);
  const activeVisualTurnRef = useRef<string | null>(null);

  const invalidateAsyncTasks = () => {
    sessionRef.current += 1;
    turnSequenceRef.current = 0;
    activeVisualTurnRef.current = null;
  };

  const createTurnId = () => {
    turnSequenceRef.current += 1;
    return `session-${sessionRef.current}-turn-${turnSequenceRef.current}`;
  };

  const isCurrentSession = (sessionId: number) => sessionId === sessionRef.current;
  const isActiveVisualTurn = (turnId: string) => activeVisualTurnRef.current === turnId;

  const updateStoryboardItem = (
    prev: GameState,
    itemId: string,
    updater: (item: StoryboardItem) => StoryboardItem
  ) => {
    const itemIndex = prev.storyboard.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return prev;

    const updatedStoryboard = [...prev.storyboard];
    updatedStoryboard[itemIndex] = updater(updatedStoryboard[itemIndex]);
    return { ...prev, storyboard: updatedStoryboard };
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.history, useUIStore.getState().isGeneratingImage]);

  useEffect(() => {
    const { status, language } = useGameStore.getState().gameState;
    const { setupStep } = useUIStore.getState();
    
    if (status < 40 && prevHpRef.current >= 40 && setupStep === 'playing') {
      addNotification(language === 'zh' ? '血量过低，意识开始模糊' : 'HP low, consciousness fading', 'system');
    } else if (status >= 40 && prevHpRef.current < 40 && setupStep === 'playing') {
      addNotification(language === 'zh' ? '意识回复正常' : 'Consciousness restored', 'system');
    }
    prevHpRef.current = status;
  }, [gameState.status, gameState.language, useUIStore.getState().setupStep]);

  const handleReset = () => {
    if (confirm(UI_STRINGS[gameState.language].resetConfirm)) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      invalidateAsyncTasks();
      resetGame();
      resetUI();
      setSetupStep('language');
      setActiveTab('status');
    }
  };

  const handleReweave = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    invalidateAsyncTasks();
    reweaveGame();
    setInput('');
    setIsGeneratingImage(false);
    setIsLoading(false);
    
    setTimeout(() => {
      startGame();
    }, 100);
  };

  const handleNodeClick = (node: LocationNode) => {
    if (node.id === gameState.currentLocationId) {
      setInput(gameState.language === 'zh' ? `查看 ${node.name}` : `Inspect ${node.name}`);
    } else {
      setInput(gameState.language === 'zh' ? `前往 ${node.name}` : `Go to ${node.name}`);
    }
  };

  const handleLanguageSelect = (lang: 'en' | 'zh') => {
    setGameState(prev => ({ ...prev, language: lang }));
    setSetupStep('api');
  };

  const handleSetupWorld = (worldDesc: string) => {
    setGameState(prev => ({
      ...prev,
      world: { description: worldDesc, rules: [] }
    }));
    setSetupStep('character');
  };

  const handleSetupCharacter = (char: Character) => {
    setGameState(prev => ({
      ...prev,
      character: char
    }));
    setSetupStep('chapters');
  };

  const startGame = async () => {
    invalidateAsyncTasks();
    setSetupStep('playing');
    setGameState(prev => ({ ...prev, showGuide: true }));
    setIsLoading(true);
    setVideoUrl(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    const introContent = `[size=18][b]Initializing Narrative...[/b][/size]

[color=amber][b]World:[/b][/color] ${gameState.world?.description}
[color=amber][b]Protagonist:[/b][/color] ${gameState.character?.name} (${gameState.character?.traits})

[b]Game Mechanics:[/b]
- [i]Chapters:[/i] ${gameState.totalChapters} Chapters to complete.
- [i]Rules:[/i] You must follow the World Rules. 1 new rule will be added each chapter.
- [i]Inventory:[/i] Items in your backpack will affect your status and physical state.
- [i]Endings:[/i] 
  - [color=emerald]Happy:[/color] < 2 violations AND > 70 status.
  - [color=red]Bad:[/color] > 4 violations OR 0 status.
  - [color=gray]Open:[/color] Otherwise.

[i]System: Generating world rules and initial scene...[/i]`;

    setGameState(prev => ({
      ...prev,
      history: [{
        id: 'intro-system',
        role: 'system',
        content: introContent,
        timestamp: Date.now()
      }]
    }));

    const systemPrompt = buildStartGamePrompt(
      gameState.language,
      gameState.world?.description || '',
      gameState.character!,
      gameState.totalChapters
    );

    let response = '';
    let retryCount = 0;
    const maxRetries = 2;

    while (retryCount <= maxRetries) {
      if (signal.aborted) return;
      try {
        response = await callAI(apiSettings, [], systemPrompt);
        if (response.startsWith('Error:')) {
          throw new Error(response);
        }
        break;
      } catch (e) {
        console.error(`AI Call Attempt ${retryCount + 1} failed:`, e);
        retryCount++;
        if (retryCount > maxRetries) {
          if (!signal.aborted) {
            alert(gameState.language === 'zh' ? '连接世界失败，请检查网络或 API 设置。' : 'Failed to connect to the world. Please check network or API settings.');
            setIsLoading(false);
          }
          return;
        }
        await new Promise(res => setTimeout(res, 1500));
      }
    }

    if (signal.aborted) return;

    try {
      let jsonStr = response;
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      } else {
        const firstBrace = response.indexOf('{');
        const lastBrace = response.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          jsonStr = response.substring(firstBrace, lastBrace + 1);
        }
      }
      
      const data = JSON.parse(jsonStr.replace(/```json|```/g, ''));
      
      const startNode = data.map_nodes?.find((n: any) => n.status === 'current');
      if (startNode) {
        addNotification(startNode.name, 'location');
      }

      setGameState(prev => ({
        ...prev,
        world: { ...prev.world!, rules: data.rules },
        mapNodes: data.map_nodes || [],
        mapEdges: data.map_edges || [],
        currentLocationId: data.map_nodes?.find((n: any) => n.status === 'current')?.id || '',
        history: [
          ...prev.history,
          {
            id: 'start',
            role: 'assistant',
            content: data.scene,
            timestamp: Date.now()
          }
        ]
      }));
      setOptions(data.options || []);
      setSetupStep('playing');

      if (data.next_static_prompt) {
        const sessionId = sessionRef.current;
        const introTurnId = createTurnId();
        activeVisualTurnRef.current = introTurnId;
        setIsGeneratingImage(true);
        generateImage(apiSettings, data.next_static_prompt).then(imageUrl => {
          if (imageUrl) {
            const img = new Image();
            const complexity = data.action_complexity || 'Static';
            let duration = 3;
            if (complexity === 'Static') duration = 2;
            else if (complexity === 'Complex Interaction') duration = 5;

            const newStoryboardItem: StoryboardItem = {
              id: introTurnId,
              chapter: 0,
              step: 0,
              imageUrl: imageUrl,
              text: data.scene,
              actionText: data.next_static_prompt,
              actionComplexity: complexity as any,
              videoSpec: data.Video_Spec,
              videoDirector: data.video_director,
              nextStaticPrompt: data.next_static_prompt,
              videoUrl: (apiSettings.videoApiKey && data.video_director) ? 'pending' : undefined
            };

            const handleImageDone = () => {
              if (!isCurrentSession(sessionId)) return;

              setGameState(prev => ({
                ...prev,
                currentImage: isActiveVisualTurn(introTurnId) && !signal.aborted ? imageUrl : prev.currentImage,
                storyboard: [...prev.storyboard, newStoryboardItem]
              }));

              if (apiSettings.videoApiKey && data.video_director) {
                const vd = data.video_director;
                const videoPrompt = `Starting from the provided image, [Camera: ${vd.camera_shot.type}, ${vd.camera_shot.pov}, ${vd.camera_shot.movement}, ${vd.camera_shot.angle}]. ${vd.action_instruction}. ${vd.visual_consistency}. ${vd.lighting_change}. High fidelity, cinematically smooth.`;
                
                generateVideo(apiSettings, videoPrompt, imageUrl, duration).then(videoUrl => {
                  if (!isCurrentSession(sessionId)) return;

                  if (videoUrl) {
                    setGameState(prev => {
                      let nextState = updateStoryboardItem(prev, introTurnId, item => ({ ...item, videoUrl }));
                      if (nextState === prev) return prev;
                      if (isActiveVisualTurn(introTurnId)) {
                        nextState = { ...nextState, currentVideo: videoUrl };
                      }
                      return nextState;
                    });
                    return;
                  }

                  setGameState(prev => updateStoryboardItem(prev, introTurnId, item => ({ ...item, videoUrl: 'failed' })));
                  if (isActiveVisualTurn(introTurnId) && !signal.aborted) setIsGeneratingImage(false);
                }).catch(e => {
                  console.error("Background video generation failed", e);
                  if (!isCurrentSession(sessionId)) return;

                  setGameState(prev => updateStoryboardItem(prev, introTurnId, item => ({ ...item, videoUrl: 'failed' })));
                  if (isActiveVisualTurn(introTurnId) && !signal.aborted) setIsGeneratingImage(false);
                });
                return;
              }

              if (isActiveVisualTurn(introTurnId) && !signal.aborted) setIsGeneratingImage(false);
            };

            img.onload = handleImageDone;
            img.onerror = handleImageDone;
            img.src = imageUrl;
          } else {
            if (isActiveVisualTurn(introTurnId) && !signal.aborted) {
              setIsGeneratingImage(false);
              addNotification(gameState.language === 'zh' ? '初始场景图像生成失败' : 'Initial scene image generation failed', 'system');
            }
          }
        }).catch(() => {
          if (isActiveVisualTurn(introTurnId) && !signal.aborted) {
            setIsGeneratingImage(false);
            addNotification(gameState.language === 'zh' ? '初始场景图像生成失败' : 'Initial scene image generation failed', 'system');
          }
        });
      }
    } catch (e) {
      console.error("Failed to parse AI response", e);
      console.error("Raw AI Response:", response);
      if (!signal.aborted) {
        setGameState(prev => ({
          ...prev,
          world: { ...prev.world!, rules: ["Don't talk to strangers", "Keep your light on", "Trust no one", "Stay hydrated", "Check your map"] },
          history: [...prev.history, { id: 'err', role: 'assistant', content: "The world begins to form...", timestamp: Date.now() }]
        }));
      }
    }
    if (!signal.aborted) setIsLoading(false);
  };

  const handleAction = async (action: string) => {
    const currentState = useGameStore.getState().gameState;
    const { isLoading } = useUIStore.getState();
    if (!action.trim() || isLoading || currentState.isGameOver) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: action,
      timestamp: Date.now()
    };

    const updatedHistory = [...currentState.history, newMessage];
    setGameState(prev => ({ ...prev, history: updatedHistory }));
    setInput('');
    setIsLoading(true);
    setVideoUrl(null);
    setIsConducting(true);
    setTimeout(() => {
      if (!signal.aborted) setIsConducting(false);
    }, 2000);

    const isRestAction = action.includes('[休息]') || action.includes('[Rest]');
    const newStepsSinceRest = isRestAction ? 0 : currentState.stepsSinceRest + 1;

    const systemPrompt = buildActionPrompt(currentState, newStepsSinceRest);

    let response = '';
    let retryCount = 0;
    const maxRetries = 2;

    const apiHistory = updatedHistory.map(m => {
      if (m.role === 'assistant') {
        return { ...m, content: JSON.stringify({ narrative: m.content }) };
      }
      return m;
    });

    while (retryCount <= maxRetries) {
      if (signal.aborted) return;
      try {
        response = await callAI(apiSettings, apiHistory, systemPrompt);
        if (response.startsWith('Error:')) {
          throw new Error(response);
        }
        break;
      } catch (e) {
        console.error(`AI Call Attempt ${retryCount + 1} failed:`, e);
        retryCount++;
        if (retryCount > maxRetries) {
          if (!signal.aborted) {
            setGameState(prev => ({
              ...prev,
              history: [...updatedHistory, {
                id: 'err',
                role: 'assistant',
                content: currentState.language === 'zh' 
                  ? "（世界线发生剧烈波动，你的意识暂时中断。请尝试重新连接或刷新页面。）" 
                  : "(The timeline fluctuates violently, your consciousness is temporarily interrupted. Please try reconnecting or refreshing the page.)",
                timestamp: Date.now()
              }]
            }));
            setIsLoading(false);
          }
          return;
        }
        await new Promise(res => setTimeout(res, 1500));
      }
    }
    
    if (signal.aborted) return;

    try {
      let jsonStr = response;
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      } else {
        const firstBrace = response.indexOf('{');
        const lastBrace = response.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          jsonStr = response.substring(firstBrace, lastBrace + 1);
        }
      }
      
      const data = JSON.parse(jsonStr.replace(/```json|```/g, ''));
      const actionChapterForDisplay = currentState.currentChapter;
      const actionStepForDisplay = Math.max(1, Math.min(4, currentState.currentStep));

      if (data.update.inventory_add && data.update.inventory_add.length > 0) {
        data.update.inventory_add.forEach((item: any) => {
          addNotification(item.name, 'item');
        });
      }

      if (data.update.map_nodes) {
        const newNodes = data.update.map_nodes.filter((n: any) => 
          !currentState.mapNodes.find(gn => gn.id === n.id) && n.status !== 'unknown'
        );
        newNodes.forEach((n: any) => {
          addNotification(n.name, 'location');
        });
      }

      setGameState(prev => {
        let newInventory = [...prev.inventory];
        if (data.update.inventory_add) {
          data.update.inventory_add.forEach((item: any) => {
            const existingIndex = newInventory.findIndex(i => i.name === item.name);
            if (existingIndex !== -1) {
              newInventory[existingIndex] = {
                ...newInventory[existingIndex],
                quantity: newInventory[existingIndex].quantity + (item.quantity || 1)
              };
            } else {
              newInventory.push({ 
                id: Math.random().toString(36).substr(2, 9), 
                name: item.name,
                description: item.description,
                quantity: item.quantity || 1
              });
            }
          });
        }
        if (data.update.inventory_remove) {
          data.update.inventory_remove.forEach((itemName: string) => {
            const existingIndex = newInventory.findIndex(i => i.name === itemName);
            if (existingIndex !== -1) {
              if (newInventory[existingIndex].quantity > 1) {
                newInventory[existingIndex] = {
                  ...newInventory[existingIndex],
                  quantity: newInventory[existingIndex].quantity - 1
                };
              } else {
                newInventory.splice(existingIndex, 1);
              }
            }
          });
        }

        if (data.update.violated_rule) {
          setShowWarning(true);
          setIsGlitching(true);
          setTimeout(() => {
            if (!signal.aborted) {
              setShowWarning(false);
              setIsGlitching(false);
            }
          }, 1000);
        }

        const newNodes = data.update.map_nodes || prev.mapNodes;
        const newEdges = data.update.map_edges || prev.mapEdges;
        const newCurrentId = newNodes.find((n: any) => n.status === 'current')?.id || prev.currentLocationId;
        
        const didCompleteChapter = prev.currentStep >= 4;
        const interactionNextChapter = didCompleteChapter ? prev.currentChapter + 1 : prev.currentChapter;
        const interactionNextStep = didCompleteChapter ? 1 : prev.currentStep + 1;
        const hasExceededChapterLimit = interactionNextChapter > prev.totalChapters;
        const safeNextChapter = hasExceededChapterLimit
          ? prev.totalChapters
          : Math.max(1, Math.min(prev.totalChapters, interactionNextChapter));
        const didAdvanceChapter = safeNextChapter > prev.currentChapter;
        const nextStatus = Math.max(0, Math.min(100, data.update.status ?? prev.status));
        const nextViolations = data.update.violations ?? prev.violations;
        const isGameOver = data.update.is_game_over || hasExceededChapterLimit || nextStatus <= 0 || nextViolations > 4;
        const safeNextStep = hasExceededChapterLimit
          ? prev.currentStep
          : Math.max(1, Math.min(4, interactionNextStep));

        const newUnlocked = [...prev.unlockedChapters];
        if (didAdvanceChapter && !isGameOver && !newUnlocked.includes(safeNextChapter)) {
          newUnlocked.push(safeNextChapter);
        }

        let newRules = [...(prev.world?.rules || [])];
        if (data.update.new_rule && didAdvanceChapter && !isGameOver) {
          newRules = [...newRules, data.update.new_rule];
        }

        return {
          ...prev,
          world: prev.world ? { ...prev.world, rules: newRules } : null,
          status: nextStatus,
          violations: nextViolations,
          inventory: newInventory,
          mapNodes: newNodes,
          mapEdges: newEdges,
          currentLocationId: newCurrentId,
          weather: data.update.weather ?? prev.weather,
          time: data.update.time ?? prev.time,
          currentStep: safeNextStep,
          currentChapter: safeNextChapter,
          unlockedChapters: newUnlocked,
          isGameOver: isGameOver,
          ending: data.update.ending ?? (isGameOver ? (nextStatus <= 0 || nextViolations > 4 ? 'Bad' : (nextViolations < 2 && nextStatus > 70 ? 'Happy' : 'Open')) : null),
          summary: data.update.summary ?? prev.summary,
          physicalStates: data.update.physical_states ?? prev.physicalStates,
          stepsSinceRest: newStepsSinceRest,
          history: [...updatedHistory, {
            id: Date.now().toString(),
            role: 'assistant',
            content: data.narrative,
            timestamp: Date.now(),
            hpBreakdown: data.update.hp_breakdown
          }]
        };
      });
      setOptions(data.options || []);
      const sessionId = sessionRef.current;
      const actionTurnId = createTurnId();

      if ((data.video_director || apiSettings.videoApiKey) && currentState.currentImage) {
        activeVisualTurnRef.current = actionTurnId;
        setIsGeneratingImage(true);
        const vd = data.video_director;
        const videoPrompt = vd
          ? `Starting from the provided image, [Camera: ${vd.camera_shot?.type || 'Medium Shot'}, ${vd.camera_shot?.pov || 'First-person'}, ${vd.camera_shot?.movement || 'steady tracking'}, ${vd.camera_shot?.angle || 'eye-level'}]. ${vd.action_instruction || ''}. ${vd.visual_consistency || ''}. ${vd.lighting_change || ''}. High fidelity, cinematically smooth.`
          : `Starting from the provided image, cinematic first-person movement that reflects the player's latest action: ${action}. Keep environment and character continuity with the current frame, show clear motion consequence from the narrative: ${data.narrative}. High fidelity, cinematically smooth.`;
        const complexity = data.action_complexity || 'Simple Action';
        let duration = 3;
        if (complexity === 'Static') duration = 2;
        else if (complexity === 'Complex Interaction') duration = 5;

        const newStoryboardItem: StoryboardItem = {
          id: actionTurnId,
          chapter: actionChapterForDisplay,
          step: actionStepForDisplay,
          imageUrl: currentState.currentImage, // Will be updated if fallback image is generated
          text: data.narrative,
          actionText: videoPrompt,
          actionComplexity: complexity as any,
          videoSpec: data.Video_Spec,
          videoDirector: data.video_director,
          nextStaticPrompt: data.next_static_prompt,
          videoUrl: apiSettings.videoApiKey ? 'pending' : undefined
        };

        // Add item to storyboard immediately so UI can show loading state
        setGameState(prev => ({
          ...prev,
          storyboard: [...prev.storyboard, newStoryboardItem]
        }));

        // 1. Always generate the next static image for the storyboard and next turn's background
        let imagePromise = Promise.resolve(currentState.currentImage || null as string | null);
        if (data.next_static_prompt) {
          imagePromise = generateImage(apiSettings, data.next_static_prompt).then(imageUrl => {
            if (imageUrl) {
              setGameState(prev => {
                if (!isCurrentSession(sessionId)) return prev;

                let nextState = updateStoryboardItem(prev, actionTurnId, item => ({ ...item, imageUrl }));
                if (nextState === prev) return prev;
                if (isActiveVisualTurn(actionTurnId)) {
                  nextState = { ...nextState, currentImage: imageUrl };
                }
                return nextState;
              });
            } else {
              addNotification(gameState.language === 'zh' ? '场景图像生成失败，沿用上一帧' : 'Image generation failed, reusing previous frame', 'system');
            }
            return imageUrl || currentState.currentImage || null;
          }).catch(e => {
            console.error("Image generation failed", e);
            addNotification(gameState.language === 'zh' ? '场景图像生成失败，沿用上一帧' : 'Image generation failed, reusing previous frame', 'system');
            return currentState.currentImage || null;
          });
        }

        // 2. Generate video if API key is present
        let videoPromise = Promise.resolve(null as string | null);
        if (apiSettings.videoApiKey) {
          videoPromise = imagePromise.then((firstFrameImageUrl) => 
            generateVideo(apiSettings, videoPrompt, firstFrameImageUrl || currentState.currentImage, duration)
          ).then(videoUrl => {
            if (!isCurrentSession(sessionId)) return null;

            if (videoUrl) {
              setGameState(prev => {
                let nextState = updateStoryboardItem(prev, actionTurnId, item => ({ ...item, videoUrl }));
                if (nextState === prev) return prev;
                if (isActiveVisualTurn(actionTurnId)) {
                  nextState = { ...nextState, currentVideo: videoUrl };
                }
                return nextState;
              });
            } else {
              setGameState(prev => updateStoryboardItem(prev, actionTurnId, item => ({ ...item, videoUrl: 'failed' })));
            }
            return videoUrl;
          }).catch(e => {
            console.error("Video generation failed", e);
            if (!isCurrentSession(sessionId)) return null;

            setGameState(prev => updateStoryboardItem(prev, actionTurnId, item => ({ ...item, videoUrl: 'failed' })));
            return null;
          });
        }

        // 3. Handle loading state
        Promise.all([imagePromise, videoPromise]).then(([imageUrl, videoUrl]) => {
          if (isCurrentSession(sessionId) && isActiveVisualTurn(actionTurnId) && !signal.aborted) {
            // If video was generated, UI will handle setting isGeneratingImage(false) when video ends.
            // But if video failed or wasn't requested, we must set it to false here.
            if (!videoUrl) {
              setIsGeneratingImage(false);
            }
          }
        });
      } else if (data.next_static_prompt) {
        // Fallback if no video_director
        activeVisualTurnRef.current = actionTurnId;
        setIsGeneratingImage(true);
        generateImage(apiSettings, data.next_static_prompt).then(imageUrl => {
          if (imageUrl) {
            const newStoryboardItem: StoryboardItem = {
              id: actionTurnId,
              chapter: currentState.currentChapter,
              step: currentState.currentStep,
              imageUrl: imageUrl,
              text: data.narrative,
              actionText: data.next_static_prompt,
              actionComplexity: data.action_complexity as any || 'Static',
              videoSpec: data.Video_Spec,
              nextStaticPrompt: data.next_static_prompt
            };
            if (!isCurrentSession(sessionId)) return;

            setGameState(prev => ({
              ...prev,
              currentImage: isActiveVisualTurn(actionTurnId) ? imageUrl : prev.currentImage,
              storyboard: [...prev.storyboard, newStoryboardItem]
            }));
          }
          if (isCurrentSession(sessionId) && isActiveVisualTurn(actionTurnId) && !signal.aborted) setIsGeneratingImage(false);
        }).catch(() => {
          if (isCurrentSession(sessionId) && isActiveVisualTurn(actionTurnId) && !signal.aborted) setIsGeneratingImage(false);
        });
      }
    } catch (e) {
      console.error("Failed to parse AI response", e);
      console.error("Raw AI Response:", response);
      if (!signal.aborted) {
        setGameState(prev => ({
          ...prev,
          history: [...updatedHistory, { id: 'err', role: 'assistant', content: "The world begins to form...", timestamp: Date.now() }]
        }));
      }
    }
    if (!signal.aborted) setIsLoading(false);
  };

  return {
    chatEndRef,
    handleReset,
    handleReweave,
    handleNodeClick,
    handleLanguageSelect,
    handleSetupWorld,
    handleSetupCharacter,
    startGame,
    handleAction
  };
}
