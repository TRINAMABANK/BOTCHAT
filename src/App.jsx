import React, { useState, useEffect, useRef } from 'react';
import HumanoidChatCard from './components/HumanoidChatCard';
import ProductSelectorCard from './components/ProductSelectorCard';
import BottomControls from './components/BottomControls';
import PhoneContactModal from './components/PhoneContactModal';
import OwnerDashboard from './components/OwnerDashboard';
import AdminLoginModal from './components/AdminLoginModal';
import MobileDrawer from './components/MobileDrawer';
import ProductDetailModal from './components/ProductDetailModal';
import GuideModal from './components/GuideModal';
import ReminderNotificationModal from './components/ReminderNotificationModal';
import VoiceAssistantModal from './components/VoiceAssistantModal';
import {
  HelpCircle,
  PhoneCall,
  User,
  Shield,
  ShoppingCart,
  Bot,
  Bell
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  speakVietnamese,
  stopSpeaking,
  isSynthesisSupported,
  isRecognitionSupported,
  VoiceRecognizer
} from './utils/speech';

export const App = () => {
  // Chat & Conversation States
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [botState, setBotState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking' | 'success' | 'error'
  const [isThinking, setIsThinking] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('triai_voice_enabled');
      if (saved !== null) return saved === 'true';
      return true; // Mặc định BẬT giọng đọc: khi khách hàng nhắn thì robot phát âm trả lời ngay
    }
    return true;
  });
  const [orderStep, setOrderStep] = useState(null);
  const [inputFocusTick, setInputFocusTick] = useState(0);
  const [isCatalogRevealed, setIsCatalogRevealed] = useState(false);
  const [activeCatalogField, setActiveCatalogField] = useState(null);
  const [mobileViewTab, setMobileViewTab] = useState('chat'); // 'chat' | 'catalog'
  const [fieldSyncTick, setFieldSyncTick] = useState(0);
  const skipStreamingRef = useRef(false);
  const recognizerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const consumedAskParamRef = useRef(false);
  const [interimText, setInterimText] = useState('');
  const [voiceAlert, setVoiceAlert] = useState(null);

  // Cleanup speech synthesis & recognition on unmount
  useEffect(() => {
    return () => {
      try {
        recognizerRef.current?.abort();
      } catch {}
      stopSpeaking();
    };
  }, []);

  // Detect mobile phone (< 768px or mobile user agent)
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return (
        window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      );
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(
        window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Products & Hierarchy
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);

  // Bot & System Settings
  const [settings, setSettings] = useState({
    bot_name: 'TRÍ AI',
    owner_name: 'Quang Nhựt Trí',
    hotline: '0982441446',
    show_hotline: '1'
  });

  // UI Modals & Drawers
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadLeadsCount, setUnreadLeadsCount] = useState(0);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

  const verifyAdminSession = async () => {
    try {
      const token =
        sessionStorage.getItem('triai_admin_token') ||
        localStorage.getItem('triai_admin_token') ||
        localStorage.getItem('ownerToken') ||
        localStorage.getItem('token') ||
        '';
      if (!token) {
        setIsAdminAuthenticated(false);
        return false;
      }
      const res = await fetch('/api/voice-assistant/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ok = res.ok;
      setIsAdminAuthenticated(ok);
      if (!ok && (res.status === 401 || res.status === 403)) {
        setIsVoiceAssistantOpen(false);
        try {
          sessionStorage.removeItem('triai_admin_token');
          sessionStorage.removeItem('triai_admin_user');
          localStorage.removeItem('triai_admin_token');
          localStorage.removeItem('ownerToken');
          localStorage.removeItem('token');
        } catch {}
      }
      return ok;
    } catch {
      setIsAdminAuthenticated(false);
      return false;
    }
  };

  useEffect(() => {
    verifyAdminSession();
  }, []);

  const handleOpenVoiceAssistant = async () => {
    stopSpeaking();
    try {
      recognizerRef.current?.abort();
    } catch {}
    const ok = await verifyAdminSession();
    if (!ok) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsVoiceAssistantOpen(true);
  };

  // Thư ký riêng: Trạng thái Thông báo Nhắc việc (Nút Nhắc việc)
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);

  // Initialize Session: Cuộc trò chuyện chỉ giữ nguyên khi chưa thoát (sessionStorage), khi thoát rồi vào lại thì như làm mới
  useEffect(() => {
    // Xóa sạch dữ liệu legacy ở localStorage để không bao giờ bị lưu vĩnh viễn qua các lần tắt trình duyệt
    try {
      localStorage.removeItem('triai_conversation_id');
      localStorage.removeItem('triai_chat_history');
    } catch {}

    let currentConvId = null;
    let savedMessages = [];
    try {
      currentConvId = sessionStorage.getItem('triai_conversation_id');
      const savedHistory = sessionStorage.getItem('triai_chat_history');
      if (savedHistory) {
        savedMessages = JSON.parse(savedHistory);
      }
    } catch {}

    // Lọc bỏ triệt để các tin nhắn chào cũ hoặc mẫu chào tự động từ phiên trước
    if (Array.isArray(savedMessages)) {
      savedMessages = savedMessages.filter(m => {
        if (!m || !m.content) return false;
        const c = String(m.content);
        if (m.id && String(m.id).startsWith('msg_welcome')) return false;
        if (c.includes('SALES ROBOT') || c.includes('Xin lỗi, bạn vui lòng') || c.includes('cách xưng hô để tôi tiện') || c.includes('Cột 2')) return false;
        return true;
      });
    } else {
      savedMessages = [];
    }

    if (!currentConvId) {
      currentConvId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      try {
        sessionStorage.setItem('triai_conversation_id', currentConvId);
      } catch {}
    }
    try {
      sessionStorage.setItem('triai_chat_history', JSON.stringify(savedMessages));
    } catch {}

    setConversationId(currentConvId);
    setMessages(savedMessages);
    setBotState('idle');
    setOrderStep(null);
    setIsCatalogRevealed(false);
    setActiveCatalogField(null);
    setSelectedProduct(null);

    fetchSettings();
    fetchProducts();
    fetchStats();
  }, []);

  // Auto-trigger ?ask= prompt once when navigating from SEO landing pages (/bo-nao-tri-ai, /kien-thuc/...)
  useEffect(() => {
    if (!conversationId || consumedAskParamRef.current) return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const askPrompt = urlParams.get('ask');
      if (askPrompt && askPrompt.trim()) {
        consumedAskParamRef.current = true;
        setTimeout(() => {
          handleSendMessage(askPrompt.trim(), undefined, null);
        }, 250);
      }
    } catch {}
  }, [conversationId]);

  // Persist Messages in current session only (chỉ giữ nguyên khi chưa thoát webapp)
  useEffect(() => {
    if (messages.length > 0 && conversationId) {
      try {
        sessionStorage.setItem('triai_conversation_id', conversationId);
        sessionStorage.setItem('triai_chat_history', JSON.stringify(messages));
      } catch {}
    }
  }, [messages, conversationId]);

  // Fetch Settings
  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        const loaded = data.products || [];
        setProducts(loaded);
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const pid = urlParams.get('productId');
          if (pid) {
            const target = loaded.find((p) => String(p.id) === String(pid));
            if (target) {
              setSelectedProduct(target);
              setActiveCatalogField(target.field || 'Tất cả');
              setFieldSyncTick((t) => t + 1);
              setIsCatalogRevealed(true);
            }
          }
        } catch {}
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Stats (Only for logged-in Admin)
  const fetchStats = async () => {
    try {
      const token = sessionStorage.getItem('triai_admin_token') || localStorage.getItem('triai_admin_token') || localStorage.getItem('ownerToken') || '';
      if (!token) return;
      const res = await fetch('/api/crm/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.stats) {
        setUnreadLeadsCount(data.stats.newLeads || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Thư ký riêng: Tải số lượng thông báo nhắc việc chưa xem
  const fetchUnreadNotifications = async () => {
    try {
      const token = sessionStorage.getItem('triai_admin_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/notifications/unread', { headers });
      const data = await res.json();
      if (data.success) {
        setUnreadNotifCount(data.count || 0);
        if (data.notifications && data.notifications.length > 0) {
          setNotifications(prev => {
            const newMap = new Map();
            data.notifications.forEach(n => newMap.set(n.notification_id || n.id, n));
            prev.forEach(p => {
              const id = p.notification_id || p.id;
              if (!newMap.has(id)) newMap.set(id, p);
            });
            return Array.from(newMap.values());
          });
        }
      }
    } catch (_) {}
  };

  // Thư ký riêng: Tải toàn bộ danh sách thông báo khi bấm nút Nhắc việc
  const fetchFullNotifications = async () => {
    setIsLoadingNotifs(true);
    try {
      const token = sessionStorage.getItem('triai_admin_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/notifications', { headers });
      const data = await res.json();
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
        if (data.count !== undefined) {
          setUnreadNotifCount(data.count);
        }
      }
    } catch (err) {
      console.error('[NOTIFICATIONS FETCH ERROR]', err);
    } finally {
      setIsLoadingNotifs(false);
    }
  };

  // Thao tác A: Bấm "Đã xem" -> Ẩn khỏi unread, giữ nguyên công việc, không xóa việc
  const handleMarkNotificationAsRead = async (notifId) => {
    try {
      const token = sessionStorage.getItem('triai_admin_token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      const res = await fetch(`/api/notifications/${notifId}/read`, {
        method: 'POST',
        headers
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev =>
          prev.map(n => ((n.notification_id === notifId || n.id === notifId) ? { ...n, is_read: 1, read_at: data.readAt } : n))
        );
        setUnreadNotifCount(data.unreadCount !== undefined ? data.unreadCount : Math.max(0, unreadNotifCount - 1));
      }
    } catch (err) {
      console.error('[MARK READ ERROR]', err);
    }
  };

  // Thao tác B: Bấm "Nhắc lại" -> Đóng modal, mở lại ô chat chính với câu hỏi dời lịch từ thư ký
  const handleRescheduleNotification = async (notif) => {
    try {
      setIsReminderModalOpen(false);
      const token = sessionStorage.getItem('triai_admin_token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      const notifId = notif.notification_id || notif.id;
      const res = await fetch(`/api/notifications/${notifId}/reschedule`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ conversationId })
      });
      const data = await res.json();

      const timeDisplay = notif.remind_at
        ? new Date(notif.remind_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ngày ' + new Date(notif.remind_at).toLocaleDateString('vi-VN')
        : 'vừa qua';

      const promptReply = data.promptReply || `Dạ, công việc **"${notif.title}"** hiện tại đang được nhắc lúc **${timeDisplay}**. Anh muốn dời sang thời gian nào ạ?`;

      setMessages(prev => [
        ...prev,
        {
          id: `msg_a_resched_${Date.now()}`,
          senderType: 'assistant',
          content: promptReply,
          createdAt: new Date().toISOString()
        }
      ]);
      setMobileViewTab('chat');
      setInputFocusTick(t => t + 1);
    } catch (err) {
      console.error('[RESCHEDULE ERROR]', err);
    }
  };

  // Định kỳ quét thông báo nhắc việc mới mỗi 15 giây
  useEffect(() => {
    fetchUnreadNotifications();
    const notifInterval = setInterval(fetchUnreadNotifications, 15000);
    return () => clearInterval(notifInterval);
  }, []);


  // Send Message to AI Sales Engine
  const handleSendMessage = async (text, overrideProduct = null, actionType = null, attachment = null) => {
    if (((!text || !text.trim()) && !attachment) || isThinking || isStreaming) return;

    // Hủy nhận diện giọng nói nếu đang active
    if (recognizerRef.current?.isListening) {
      try {
        recognizerRef.current.abort();
      } catch {}
    }
    setInterimText('');

    // Dừng phát âm thanh trước đó nếu đang nói
    stopSpeaking();

    // Khách xác nhận làm mới trực tiếp qua chat
    const normInput = text.trim().toLowerCase();
    const isDirectResetConfirm = /(?:^xác nhận làm mới$|^xac nhan lam moi$|^đồng ý làm mới$|^dong y lam moi$|^xác nhận xóa chat$|^xac nhan xoa chat$)/i.test(normInput);
    if (isDirectResetConfirm) {
      await handleResetChat(true);
      return;
    }

    const prodToUse = overrideProduct !== undefined ? overrideProduct : selectedProduct;

    // 1. Add User Message
    const userMsg = {
      id: `msg_u_${Date.now()}`,
      senderType: 'user',
      content: text,
      attachment: attachment || null,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);

    setBotState('thinking');
    setIsThinking(true);

    try {
      const token = sessionStorage.getItem('triai_admin_token');
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          conversationId,
          message: text,
          selectedProduct: prodToUse,
          actionType,
          attachment: attachment || undefined,
          clientDevice: isMobile ? 'mobile' : 'desktop'
        })
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Lỗi xử lý tin nhắn');
      }

      if (data.actionType === 'RESET_CHAT_NOW') {
        setIsThinking(false);
        setBotState('idle');
        await handleResetChat(true);
        return;
      }

      setIsThinking(false);
      setIsStreaming(true);
      if (!voiceEnabled) {
        setBotState('idle');
      }

      const isEnteringOrderFlow = Boolean(
        data.orderFlow?.active ||
        data.orderFlow?.step ||
        data.leadCreated ||
        data.leadCaptured ||
        data.stage === 'COLLECTING_PHONE' ||
        data.requiresInput === 'PHONE'
      );
      const isExplicitViewAsk = /(?:cho\s+(?:anh|chi|em|toi|minh|bac|chu|co)?\s*(?:xem|coi)|xem\s+(?:lai\s+)?san\s+pham|xem\s+chi\s+tiet|mo\s+(?:lai\s+)?cot\s+2|hien\s+cot\s+2|xem\s+hinh|xem\s+anh)\b/i.test(text);

      if (data.revealCatalog === false || (isEnteringOrderFlow && !isExplicitViewAsk)) {
        setIsCatalogRevealed(false);
      } else if (data.revealCatalog || isExplicitViewAsk) {
        setIsCatalogRevealed(true);
      }
      if (data.recommendedField) {
        setActiveCatalogField(data.recommendedField);
        setFieldSyncTick((t) => t + 1);
      }
      if (data.recommendedProduct) {
        setSelectedProduct(data.recommendedProduct);
      }
      setOrderStep(data.orderFlow?.step || null);

      const fullReply = data.reply;
      const replyWords = fullReply.split(' ');
      const assistantMsgId = data.messageId || `msg_a_${Date.now()}`;
      skipStreamingRef.current = false;

      if (voiceEnabled) {
        speakVietnamese(fullReply, {
          onStart: () => setBotState('speaking'),
          onEnd: () => setBotState((prev) => (prev === 'speaking' ? 'idle' : prev))
        });
      }

      setMessages(prev => [
        ...prev,
        {
          id: assistantMsgId,
          senderType: 'assistant',
          content: '',
          metadata: {
            leadCreated: data.leadCreated,
            recommendedProduct: data.recommendedProduct,
            actionType: data.actionType,
            isResetPrompt: Boolean(data.isResetPrompt),
            suggestedActions: data.suggestedActions || []
          },
          actionType: data.actionType,
          isResetPrompt: Boolean(data.isResetPrompt),
          suggestedActions: data.suggestedActions || [],
          createdAt: new Date().toISOString()
        }
      ]);

      let accumulated = '';
      for (let i = 0; i < replyWords.length; i++) {
        if (skipStreamingRef.current) {
          setMessages(prev =>
            prev.map(m => (m.id === assistantMsgId ? { ...m, content: fullReply } : m))
          );
          break;
        }
        const word = replyWords[i];
        accumulated += (i > 0 ? ' ' : '') + word;
        setMessages(prev =>
          prev.map(m => (m.id === assistantMsgId ? { ...m, content: accumulated } : m))
        );
        const wordDelay = /[.!?]\**$|\n/.test(word) ? 150 : /[,;:]\**$/.test(word) ? 110 : 68;
        await new Promise(r => setTimeout(r, wordDelay));
      }

      setIsStreaming(false);
      setInputFocusTick((t) => t + 1);

      if (data.leadCreated) {
        setBotState('success');
        confetti({ particleCount: 90, spread: 60, origin: { y: 0.7 } });
        fetchStats();
        setTimeout(() => setBotState('idle'), 4500);
      } else if (!voiceEnabled) {
        setBotState('idle');
      }
    } catch (err) {
      console.error(err);
      setIsThinking(false);
      setIsStreaming(false);
      setInputFocusTick((t) => t + 1);
      setBotState('error');

      setMessages(prev => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          senderType: 'assistant',
          content: `⚠️ Xin lỗi bạn, kết nối với AI Sales Engine tạm thời gián đoạn. Bạn có thể gọi hotline: ${settings.hotline}.`,
          createdAt: new Date().toISOString()
        }
      ]);
      setTimeout(() => setBotState('idle'), 4000);
    }
  };

  // Hiển thị thông báo Voice Alert kèm tự động ẩn sau 9 giây
  const showVoiceAlert = (msg) => {
    setVoiceAlert(msg);
    if (msg) {
      setTimeout(() => {
        setVoiceAlert((curr) => (curr === msg ? null : curr));
      }, 9000);
    }
  };

  // Real Vietnamese Speech-to-Text voice capture using VoiceRecognizer module
  const handleVoiceInput = async () => {
    // Nếu robot đang phát giọng nói, dừng nói trước
    if (botState === 'speaking') {
      stopSpeaking();
      setBotState('idle');
    }

    // Nếu đang lắng nghe, nhấn lần nữa để dừng nghe
    if (botState === 'listening') {
      try {
        recognizerRef.current?.stop();
      } catch {}
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      } catch {}
      setBotState('idle');
      setInterimText('');
      return;
    }

    // Universal G15 MediaRecorder + Gemini Audio Fallback (works on iPhone Safari, Cốc Cốc, Zalo Browser & Android)
    const startUniversalAudioCapture = async () => {
      if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        showVoiceAlert('Thiết bị hiện tại chưa cấp quyền Micro hoặc không hỗ trợ ghi âm.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const audioBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          if (audioBlob.size < 400) {
            setBotState('idle');
            setInterimText('');
            return;
          }
          setInterimText('⏳ G15 AI đang nghe & chuyển giọng nói thành chữ...');
          const reader = new FileReader();
          reader.onload = async () => {
            try {
              const res = await fetch('/api/chat/audio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dataUrl: String(reader.result || ''), conversationId })
              });
              const data = await res.json();
              setInterimText('');
              setBotState('idle');
              if (data.success && data.transcript && data.transcript.trim()) {
                handleSendMessage(data.transcript.trim(), selectedProduct, null);
              } else {
                showVoiceAlert('G15 Audio chưa nghe rõ câu hỏi, bạn nói gần micro hơn giúp mình nhé.');
              }
            } catch {
              setInterimText('');
              setBotState('idle');
            }
          };
          reader.readAsDataURL(audioBlob);
        };

        setVoiceAlert(null);
        setBotState('listening');
        setInterimText('🎙️ Đang ghi âm G15 AI (Nhấn Mic lần nữa để gửi)...');
        recorder.start();
      } catch {
        setBotState('idle');
        showVoiceAlert('Bạn vui lòng cho phép quyền sử dụng Micro để trò chuyện bằng giọng nói nhé!');
      }
    };

    if (!isRecognitionSupported()) {
      await startUniversalAudioCapture();
      return;
    }

    // Hủy và dọn dẹp instance cũ trước khi tạo mới để tránh xung đột kết nối
    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {}
      recognizerRef.current = null;
    }

    setVoiceAlert(null);
    setInterimText('');

    const rec = new VoiceRecognizer({
      onStart: () => {
        setBotState('listening');
        setInterimText('');
        setVoiceAlert(null);
      },
      onInterim: (text) => {
        setInterimText(text);
      },
      onFinal: (finalText) => {
        setInterimText('');
        setBotState('idle');
        if (finalText && finalText.trim()) {
          handleSendMessage(finalText.trim(), selectedProduct, null);
        }
      },
      onError: (friendlyMsg, errCode) => {
        setBotState('idle');
        setInterimText('');
        if (errCode && ['service-not-allowed', 'network', 'language-not-supported'].includes(errCode)) {
          startUniversalAudioCapture();
          return;
        }
        if (friendlyMsg) {
          showVoiceAlert(friendlyMsg);
        }
      },
      onEnd: () => {
        setBotState((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    });

    recognizerRef.current = rec;
    await rec.start();
  };

  // Dừng phát âm thanh ngay lập tức
  const handleStopSpeaking = () => {
    stopSpeaking();
    setBotState((prev) => (prev === 'speaking' ? 'idle' : prev));
  };

  // Toggle Text-to-Speech Vietnamese Voice
  const handleToggleVoice = () => {
    if (!isSynthesisSupported()) {
      showVoiceAlert('Trình duyệt hiện tại chưa hỗ trợ phát giọng nói Web Speech. Bạn nên dùng Google Chrome hoặc Microsoft Edge để có trải nghiệm tốt nhất!');
      return;
    }
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
      try {
        localStorage.setItem('triai_voice_enabled', 'false');
      } catch {}
      setBotState((prev) => (prev === 'speaking' ? 'idle' : prev));
    } else {
      setVoiceEnabled(true);
      try {
        localStorage.setItem('triai_voice_enabled', 'true');
      } catch {}
      speakVietnamese(
        'Dạ, tôi đã bật giọng nói tiếng Việt. Từ giờ tôi sẽ đọc câu trả lời cho bạn nghe nhé!',
        {
          onStart: () => setBotState('speaking'),
          onEnd: () => setBotState((prev) => (prev === 'speaking' ? 'idle' : prev)),
          onError: () => setBotState((prev) => (prev === 'speaking' ? 'idle' : prev))
        }
      );
    }
  };

  // Read a specific message aloud in Vietnamese
  const handleSpeakMessage = (text) => {
    if (!isSynthesisSupported()) {
      showVoiceAlert('Trình duyệt hiện tại chưa hỗ trợ phát giọng nói Web Speech. Bạn nên dùng Google Chrome hoặc Microsoft Edge để có trải nghiệm tốt nhất!');
      return;
    }
    if (botState === 'speaking') {
      stopSpeaking();
      setBotState('idle');
      return;
    }
    speakVietnamese(text, {
      onStart: () => setBotState('speaking'),
      onEnd: () => setBotState((prev) => (prev === 'speaking' ? 'idle' : prev)),
      onError: () => setBotState((prev) => (prev === 'speaking' ? 'idle' : prev))
    });
  };

  // When customer clicks a product card
  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
  };

  // When customer clicks an action button
  const handleTriggerAction = (actionKey, overrideProd = null) => {
    const targetProd = overrideProd || selectedProduct;
    const prodName = targetProd ? targetProd.name : 'máy đếm tiền';

    if (actionKey === 'Yêu cầu chủ nhân gọi lại') {
      if (overrideProd) setSelectedProduct(overrideProd);
      setIsPhoneModalOpen(true);
      return;
    }

    const promptMessage =
      actionKey === 'Đặt mua ngay'
        ? `Tôi muốn đặt mua sản phẩm ${prodName}.`
        : `Tôi quan tâm ${prodName} và muốn: ${actionKey}.`;
    if (actionKey === 'Đặt mua ngay') {
      setInputFocusTick((t) => t + 1);
    }
    setMobileViewTab('chat');
    handleSendMessage(promptMessage, targetProd, actionKey);
  };

  // When customer clicks `👁️ Xem chi tiết`
  const handleViewProductDetail = (prod) => {
    setDetailProduct(prod || selectedProduct);
    setIsProductDetailOpen(true);
  };

  // Quick Phone Form Submission
  const handlePhoneFormSubmit = async ({ name, phone, note, consent }) => {
    try {
      const prodName = selectedProduct ? selectedProduct.name : 'Máy đếm tiền & Thiết bị';
      const promptText = `Tôi tên là ${name}, số điện thoại của tôi là ${phone}. Tôi quan tâm sản phẩm "${prodName}". ${note ? `Ghi chú: ${note}. ` : ''}Tôi đồng ý để chủ nhân trực tiếp liên hệ lại.`;
      
      handleSendMessage(promptText, selectedProduct, 'Yêu cầu chủ nhân gọi lại');
    } catch (err) {
      console.error(err);
    }
  };

  // Reset conversation handler
  const handleResetChat = async (skipConfirm = false) => {
    if (skipConfirm || window.confirm('Bạn có muốn làm mới cuộc trò chuyện này không?')) {
      stopSpeaking();
      if (conversationId) {
        try {
          const admTok = sessionStorage.getItem('triai_admin_token') || localStorage.getItem('ownerToken');
          if (admTok) {
            await fetch(`/api/chat/conversations/${conversationId}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${admTok}` }
            });
          }
        } catch (e) {}
      }
      const newConvId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setConversationId(newConvId);
      setMessages([]);
      try {
        sessionStorage.setItem('triai_conversation_id', newConvId);
        sessionStorage.setItem('triai_chat_history', JSON.stringify([]));
        localStorage.removeItem('triai_conversation_id');
        localStorage.removeItem('triai_chat_history');
      } catch {}

      setBotState('idle');
      setOrderStep(null);
      setIsCatalogRevealed(false);
      setActiveCatalogField(null);
      setInputFocusTick((t) => t + 1);
    }
  };

  const availableFields = Array.from(new Set(products.map(p => p.field).filter(Boolean)));

  const handlePickFieldInChat = (fieldName) => {
    setActiveCatalogField(fieldName);
    setFieldSyncTick((t) => t + 1);
    setInputFocusTick((t) => t + 1);
    const firstInField = products.find((p) => p.field === fieldName) || null;
    if (firstInField) setSelectedProduct(firstInField);
    handleSendMessage(`Tôi muốn xem các sản phẩm thuộc lĩnh vực ${fieldName}.`, firstInField, null);
  };

  const handleOpenDashboard = async () => {
    const ok = await verifyAdminSession();
    if (ok) {
      setIsDashboardOpen(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#040914] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 1. TOP HEADER NAVIGATION BAR MATCHING APPROVED MOCKUP */}
      <header className="w-full bg-[#050C1F]/90 border-b border-cyan-500/25 px-4 md:px-8 py-3 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3.5">
            {/* AI Chip Icon (Click to open Owner Dashboard) */}
            <div
              onClick={handleOpenDashboard}
              className="relative w-11 h-11 rounded-2xl bg-[#091838] border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_18px_rgba(0,240,255,0.5)] cursor-pointer hover:scale-105 transition-all"
              title="Nhấn để mở Bảng Quản trị Chủ nhân"
            >
              <span className="font-extrabold text-sm font-mono tracking-tighter">AI</span>
              {/* Circuit Corner Dots */}
              <span className="absolute -top-1 -left-1 w-1.5 h-1.5 rounded-full bg-cyan-300"></span>
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-cyan-300"></span>
              <span className="absolute -bottom-1 -left-1 w-1.5 h-1.5 rounded-full bg-cyan-300"></span>
              <span className="absolute -bottom-1 -right-1 w-1.5 h-1.5 rounded-full bg-cyan-300"></span>
            </div>

            <div>
              <h1 className="text-sm sm:text-base md:text-xl font-black text-white tracking-wide font-display flex items-center space-x-2 truncate">
                <span>{settings.bot_name}</span>
              </h1>
              <p className="hidden sm:block text-[11px] md:text-xs text-cyan-200/90 font-medium truncate">
                One Brain – Unified Memory – Conversational-First
              </p>
            </div>
          </div>

          {/* Right Action Tools: 24/7 pill + User Avatar (Admin Portal Trigger) */}
          <div className="flex items-center space-x-2 sm:space-x-3 relative flex-shrink-0">
            {/* Status Pill: Online 24/7 */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs shadow-[0_0_12px_rgba(16,185,129,0.25)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-[11px] md:text-xs">Online 24/7</span>
            </div>

            {/* User Avatar Circle (Opens Owner Dashboard / Admin Login) */}
            <button
              onClick={handleOpenDashboard}
              className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 border border-cyan-400 flex items-center justify-center text-white shadow-[0_0_10px_rgba(0,240,255,0.4)] hover:scale-105 transition-all cursor-pointer"
              title="Quản trị chủ nhân / Thiết lập tài khoản"
            >
              <User size={15} />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-md">
                  {unreadNotifCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN PROGRESSIVE ARENA (Cột 1 trước -> Tự động hiện Cột 2 khi ô chat nhắc sản phẩm liên quan) */}
      <main
        className={`flex-1 w-full mx-auto p-2.5 sm:p-4 md:p-6 flex flex-col justify-between transition-all duration-500 ${
          isCatalogRevealed ? 'max-w-7xl' : 'max-w-4xl'
        }`}
      >
        {/* Mobile & Tablet Responsive View Switcher (< 1024px) khi Cột 2 tự động mở */}
        {isCatalogRevealed && (
          <div className="lg:hidden flex items-center p-1 bg-[#06122d]/95 rounded-2xl border border-cyan-500/40 mb-3 shadow-[0_0_20px_rgba(0,240,255,0.2)] animate-fade-in">
            <button
              type="button"
              onClick={() => setMobileViewTab('chat')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                mobileViewTab === 'chat'
                  ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.45)]'
                  : 'text-slate-300 hover:text-cyan-300'
              }`}
            >
              <Bot size={16} />
              <span>Robot Hội Thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileViewTab('catalog')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all relative ${
                mobileViewTab === 'catalog'
                  ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.45)]'
                  : 'text-cyan-300 hover:text-cyan-200'
              }`}
            >
              <ShoppingCart size={16} />
              <span>Cột 2: Sản Phẩm ({products.length})</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
            </button>
          </div>
        )}

        {/* Nút tắt chuyển nhanh sang Cột 2 trên điện thoại khi khách đang ở tab Chat */}
        {isCatalogRevealed && mobileViewTab === 'chat' && (
          <div className="lg:hidden mb-2.5 px-0.5">
            <button
              type="button"
              onClick={() => setMobileViewTab('catalog')}
              className="w-full py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#071d42] via-[#0b2b60] to-[#071d42] border border-cyan-400/50 hover:border-cyan-300 text-cyan-200 text-xs font-bold flex items-center justify-between shadow-[0_0_15px_rgba(0,240,255,0.25)] active:scale-[0.98] transition-all"
            >
              <span className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
                <span>Cột 2 đã mở: Bấm để xem danh mục & sản phẩm</span>
              </span>
              <span className="font-mono text-cyan-300 font-extrabold tracking-wider">Xem Cột 2 ≫</span>
            </button>
          </div>
        )}

        <div
          className={`grid gap-4 flex-1 items-stretch ${
            isCatalogRevealed ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* CỘT 1: HUMANOID AI ROBOT & CHAT TƯ VẤN */}
          <section className={`flex flex-col h-full min-w-0 ${isCatalogRevealed && mobileViewTab !== 'chat' ? 'hidden lg:flex' : 'flex'}`}>
            <HumanoidChatCard
              messages={messages}
              isThinking={isThinking}
              isStreaming={isStreaming}
              botState={botState}
              voiceEnabled={voiceEnabled}
              availableFields={availableFields}
              isCatalogRevealed={isCatalogRevealed}
              isMobile={isMobile}
              onPickField={handlePickFieldInChat}
              onSkipStreaming={() => { skipStreamingRef.current = true; }}
              onToggleVoice={handleToggleVoice}
              onSpeakMessage={handleSpeakMessage}
              onStopSpeaking={handleStopSpeaking}
              onQuickPrompt={(prompt) => handleSendMessage(prompt, selectedProduct, null)}
              onResetChat={handleResetChat}
              isAdmin={isAdminAuthenticated}
              onOpenVoiceAssistant={handleOpenVoiceAssistant}
              onAdminFeedback={async (msg, isPositive) => {
                const token = sessionStorage.getItem('triai_admin_token');
                if (!token) return;
                let note = '';
                if (!isPositive) {
                  note = window.prompt('Anh Trí muốn sửa lại ý gì để tối nay não học?') || '';
                  if (!note.trim()) return;
                }
                try {
                  await fetch('/api/central-brain/g14/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                      conversationId,
                      customerKey: 'owner_tri',
                      signalType: isPositive ? 'DOPAMINE_REWARD' : 'PAIN_CORRECTION',
                      weight: 3.0,
                      contextSummary: isPositive ? `Sếp khen chuẩn: ${String(msg.content).slice(0, 140)}` : `Sếp sửa: ${note} | Câu cũ: ${String(msg.content).slice(0, 100)}`
                    })
                  });
                  alert(isPositive ? '👍 Đã thưởng Dopamine (+3.0) cho bộ não!' : '👎 Đã ghi nhận bài học sửa sai cho Chu kỳ Ngủ đêm G14!');
                } catch {}
              }}
              onMicClick={handleVoiceInput}
              onTriggerAction={handleTriggerAction}
              onViewProductDetail={handleViewProductDetail}
            />
          </section>

          {/* CỘT 2: PRODUCT SELECTOR & NHU CẦU (Tự động xuất hiện khi ô chat nhắc sản phẩm liên quan) */}
          {isCatalogRevealed && (
            <section className={`flex flex-col h-full min-w-0 animate-catalog-reveal ${mobileViewTab !== 'catalog' ? 'hidden lg:flex' : 'flex'}`}>
              <ProductSelectorCard
                products={products}
                selectedProduct={selectedProduct}
                externalField={activeCatalogField}
                externalFieldTick={fieldSyncTick}
                onSelectProduct={handleSelectProduct}
                onTriggerAction={handleTriggerAction}
                onViewProductDetail={handleViewProductDetail}
              />
            </section>
          )}
        </div>

        {/* 3. SYMMETRICAL BOTTOM CONTROLS */}
        <BottomControls
          onSendMessage={handleSendMessage}
          onOpenPhoneModal={() => setIsPhoneModalOpen(true)}
          onMicClick={handleVoiceInput}
          onStopSpeaking={handleStopSpeaking}
          isListening={botState === 'listening'}
          isSpeaking={botState === 'speaking'}
          isThinking={isThinking}
          isStreaming={isStreaming}
          isCatalogRevealed={isCatalogRevealed}
          interimText={interimText}
          voiceAlert={voiceAlert}
          onDismissVoiceAlert={() => setVoiceAlert(null)}
          orderStep={orderStep}
          focusTick={inputFocusTick}
          isAdmin={isAdminAuthenticated}
          onOpenVoiceAssistant={handleOpenVoiceAssistant}
        />

        {/* Micro Trust & Transparency Footer (siêu nhỏ, gọn cho SEO/Google Bot & người dùng) */}
        <footer className="mt-1.5 pt-1 text-center text-[10px] leading-tight text-slate-500/90 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 select-none">
          <span>TRÍ AI · Quang Nhựt Trí</span>
          <span aria-hidden="true">·</span>
          <a href="tel:0982441446" className="hover:text-cyan-400 transition-colors">0982 441 446</a>
          <span aria-hidden="true">·</span>
          <a href="/gioi-thieu" className="hover:text-cyan-400 transition-colors">Giới thiệu</a>
          <span aria-hidden="true">·</span>
          <a href="/chinh-sach-bao-mat" className="hover:text-cyan-400 transition-colors">Bảo mật</a>
          <span aria-hidden="true">·</span>
          <a href="/dieu-khoan" className="hover:text-cyan-400 transition-colors">Điều khoản</a>
          <span aria-hidden="true">·</span>
          <a href="https://share.google/L56vpGqSvtkPMapQY" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors">Google Maps</a>
          <span aria-hidden="true">·</span>
          <a href="https://www.youtube.com/@giamuacomvn" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors">YouTube @giamuacomvn</a>
        </footer>
      </main>

      {/* Mobile Drawer (chỉ hiện trên Tablet nếu cần, ẩn trên Mobile phone để tránh vướng) */}
      {!isMobile && (
        <MobileDrawer
          isOpen={isMobileDrawerOpen}
          isCatalogRevealed={isCatalogRevealed}
          onOpen={() => setIsMobileDrawerOpen(true)}
          onClose={() => setIsMobileDrawerOpen(false)}
          products={products}
          selectedProduct={selectedProduct}
          externalField={activeCatalogField}
          externalFieldTick={fieldSyncTick}
          onSelectProduct={handleSelectProduct}
          onTriggerAction={handleTriggerAction}
          onViewProductDetail={handleViewProductDetail}
        />
      )}

      {/* Product Detail Specifications Modal */}
      <ProductDetailModal
        isOpen={isProductDetailOpen}
        onClose={() => {
          setIsProductDetailOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
        product={detailProduct || selectedProduct}
        onConsult={(prod) => {
          handleSendMessage(`Tôi muốn tư vấn chi tiết về ${prod.name}`, prod, 'Tìm hiểu sản phẩm');
        }}
        onOrder={(prod) => {
          handleTriggerAction('Đặt mua ngay', prod);
        }}
        onCallOwner={(prod) => {
          setSelectedProduct(prod);
          setIsPhoneModalOpen(true);
        }}
      />

      {/* Guide Modal */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => {
          setIsGuideOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
      />

      {/* Reminder Notification Modal (Thư ký riêng) */}
      <ReminderNotificationModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
        notifications={notifications}
        unreadCount={unreadNotifCount}
        onMarkAsRead={handleMarkNotificationAsRead}
        onReschedule={handleRescheduleNotification}
        isLoading={isLoadingNotifs}
      />

      {/* Quick Phone Contact Modal */}
      <PhoneContactModal
        isOpen={isPhoneModalOpen}
        onClose={() => {
          setIsPhoneModalOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
        onSubmit={handlePhoneFormSubmit}
        selectedProduct={selectedProduct}
        ownerName={settings.owner_name}
      />

      {/* Owner Dashboard Modal */}
      <OwnerDashboard
        isOpen={isDashboardOpen}
        onClose={() => {
          setIsDashboardOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
        onLogout={() => {
          setIsAdminAuthenticated(false);
          setIsVoiceAssistantOpen(false);
        }}
        onRefreshData={() => {
          fetchSettings();
          fetchProducts();
          fetchStats();
        }}
      />

      {/* Voice Assistant 1.0 Modal (Admin-Only Full-Duplex Voice Conversation) */}
      {isAdminAuthenticated && (
        <VoiceAssistantModal
          isOpen={isVoiceAssistantOpen}
          onClose={() => {
            setIsVoiceAssistantOpen(false);
            setInputFocusTick((t) => t + 1);
          }}
          conversationId={conversationId}
          selectedProduct={selectedProduct}
          onUnauthorized={() => {
            setIsAdminAuthenticated(false);
            setIsVoiceAssistantOpen(false);
            setIsLoginModalOpen(true);
          }}
          onTurnComplete={({ transcript, reply, conversationId: nextConvId, recommendedProduct, recommendedField, revealCatalog }) => {
            if (nextConvId && !conversationId) {
              setConversationId(nextConvId);
            }
            const nowIso = new Date().toISOString();
            setMessages((prev) => [
              ...prev,
              {
                id: `msg_va_u_${Date.now()}`,
                senderType: 'user',
                content: transcript,
                createdAt: nowIso
              },
              {
                id: `msg_va_a_${Date.now() + 1}`,
                senderType: 'assistant',
                content: reply,
                metadata: {
                  recommendedProduct: recommendedProduct || null,
                  viaVoiceAssistant: true
                },
                createdAt: nowIso
              }
            ]);
            if (recommendedProduct) setSelectedProduct(recommendedProduct);
            if (recommendedField) {
              setActiveCatalogField(recommendedField);
              setFieldSyncTick((t) => t + 1);
            }
            if (revealCatalog) setIsCatalogRevealed(true);
          }}
        />
      )}

      {/* Admin Login Modal (Yêu cầu mật khẩu khi bấm vào Quản trị chủ nhân / Tài khoản) */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => {
          setIsLoginModalOpen(false);
          setInputFocusTick((t) => t + 1);
        }}
        onSuccess={() => {
          verifyAdminSession();
          setIsLoginModalOpen(false);
          setIsDashboardOpen(true);
        }}
      />
    </div>
  );
};

export default App;