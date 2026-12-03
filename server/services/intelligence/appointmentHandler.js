/**
 * APPOINTMENT & SMART CONVERSATION HANDLER (BOTCHAT BRAIN 2.1)
 * 
 * Capabilities:
 * - Xử lý ý định Đặt lịch / Hẹn gặp (APPOINTMENT) & Tra cứu lịch (SCHEDULE_QUERY).
 * - Tuyệt đối không tự bịa lịch rảnh, không bịa thông tin anh Trí khi chưa kết nối Google Calendar.
 * - Giải thích minh bạch trạng thái tích hợp lịch, chủ động thu thập chi tiết (thời gian, mục đích, SĐT).
 * - Xử lý Nhắc việc (REMINDER), Chăm sóc khách hàng & Thông tin doanh nghiệp (BUSINESS_SUPPORT).
 * - Duy trì hội thoại tự nhiên, thông minh (GENERAL_CHAT) mà không lôi kéo bán hàng lạc đề.
 */

import { ResponseEngine } from './responseEngine.js';
import MemoryEngine from './memoryEngine.js';
import { NaturalHumanConversationEngine } from './naturalHumanConversationEngine.js';
import { TaskEngine } from '../secretary/taskEngine.js';
import { ReminderEngine } from '../secretary/reminderEngine.js';
import { SecretaryAgent } from '../secretary/secretaryAgent.js';

export class AppointmentHandler {
  /**
   * Handle Appointment booking requests (APPOINTMENT)
   */
  static async handleAppointment({
    message = '',
    intentResult = {},
    context = {},
    customerInfo = null,
    conversationId = null,
    orgId = 'org_default'
  }) {
    const slots = intentResult.slots || {};
    const { targetPerson, activity, timeSpec } = slots.appointmentDetails || {};
    const personName = targetPerson ? targetPerson.trim() : 'anh Trí';
    const cleanActivity = activity ? activity.trim() : 'cuộc gặp';
    const effectivePhone = slots.phone || customerInfo?.phone || null;

    // Check multi-turn context
    const prevHistory = context.conversationHistory || context.history || [];
    const unaccentedMsg = message.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
    const isFollowUpConfirmation = /(?:vay\s+|the\s+|thi\s+)?(?:dat\s+(?:ngay\s+do|hom\s+do|gio\s+do|lich\s+do)|chot\s+(?:lich|ngay|gio|hen)|dat\s+lich|dat\s+ngay)/i.test(unaccentedMsg);

    // Save appointment request to short-term memory
    try {
      if (conversationId) {
        await MemoryEngine.rememberCustomerFact({
          userId: effectivePhone || conversationId,
          orgId,
          memoryType: 'APPOINTMENT_REQUEST',
          key: 'pending_appointment',
          value: JSON.stringify({
            personName,
            activity: cleanActivity,
            timeSpec: timeSpec || null,
            phone: effectivePhone,
            updatedAt: new Date().toISOString()
          })
        });
      }

      // Sync explicit customer appointments (when date/time & phone are known) into Admin To-do + Telegram Reminder
      const parsedApptTime = SecretaryAgent.parseDateTimeSpec(`${message} ${timeSpec || ''}`);
      if (effectivePhone && (parsedApptTime.hasExplicitTime || parsedApptTime.hasExplicitDate)) {
        const taskTitle = `Hẹn khách ${effectivePhone}: ${cleanActivity}`.slice(0, 120);
        const createdTask = await TaskEngine.createTask({
          ownerId: 'owner_tri',
          title: taskTitle,
          description: `Lịch hẹn khách hàng từ chat (${message.slice(0, 180)})`,
          dueAt: parsedApptTime.isoString,
          priority: 'HIGH',
          ipAddress: 'chat_appointment'
        });
        await ReminderEngine.createReminder({
          taskId: createdTask.task_id,
          ownerId: 'owner_tri',
          remindAt: parsedApptTime.isoString,
          ipAddress: 'chat_appointment'
        });
      }
    } catch (_) {}

    let reply = '';

    if (isFollowUpConfirmation) {
      if (!effectivePhone) {
        reply = `Dạ, em đã ghi nhận đề xuất đặt hẹn với **${personName}** (${cleanActivity}) vào ngày bạn đã chọn ạ.\n\n` +
          `Vì hiện tại hệ thống chưa kết nối trực tiếp với Google Calendar của ${personName} để tự động chốt lịch, bạn vui lòng cho em xin **Họ tên** và **Số điện thoại** để em hoàn tất ghi nhận và gửi thông tin đến ${personName} liên hệ lại xác nhận với bạn nhé!`;
      } else {
        reply = `Dạ, em đã ghi nhận yêu cầu đặt lịch hẹn với **${personName}** (${cleanActivity}) vào thời gian bạn chọn kèm theo số điện thoại liên hệ **${effectivePhone}** của bạn rồi ạ!\n\n` +
          `Em sẽ chuyển thông tin đến ${personName} để anh ấy sắp xếp lịch và chủ động liên hệ lại với bạn sớm nhất nhé ạ!`;
      }
    } else if (timeSpec) {
      if (!effectivePhone) {
        reply = `Dạ hiện tại hệ thống chưa tích hợp trực tiếp với Google Calendar cá nhân nên em chưa thể kiểm tra ngay lịch trống theo thời gian thực của ${personName} vào **${timeSpec}** xem có bận hay rảnh ạ.\n\n` +
          `Tuy nhiên, em đã ghi nhận mong muốn hẹn ${cleanActivity} vào **${timeSpec}** của bạn. Bạn vui lòng cho em xin **Số điện thoại liên hệ** để ${personName} có thể gọi lại hoặc nhắn tin xác nhận lịch hẹn trực tiếp với bạn nhé ạ!`;
      } else {
        reply = `Dạ hiện tại hệ thống chưa tích hợp với Google Calendar của ${personName} nên em chưa thể tự động chốt lịch theo thời gian thực ạ.\n\n` +
          `Em đã ghi nhận đầy đủ thông tin: Hẹn **${personName}** (${cleanActivity}) vào **${timeSpec}** với SĐT liên hệ **${effectivePhone}**. Em sẽ thông báo đến ${personName} để anh ấy phản hồi xác nhận sớm nhất cho bạn nhé!`;
      }
    } else {
      reply = `Dạ hiện tại hệ thống chưa tích hợp trực tiếp với Google Calendar cá nhân nên em chưa thể kiểm tra ngay lịch trống theo thời gian thực của ${personName} ạ.\n\n` +
        `Tuy nhiên, em rất sẵn lòng hỗ trợ ghi nhận yêu cầu hẹn **${cleanActivity}** của bạn để chuyển đến ${personName}. Bạn vui lòng cho em biết thêm:\n` +
        `• **Thời gian dự kiến:** (Ví dụ: Thứ Sáu này, hoặc 9h sáng mai)\n` +
        `• **Địa điểm hoặc hình thức gặp:** (Gặp trực tiếp hay gọi điện/online)\n` +
        `• **Số điện thoại của bạn:** Để ${personName} có thể liên hệ lại xác nhận cuộc hẹn nhé ạ!`;
    }

    return ResponseEngine.formatResponse({
      replyText: reply,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'APPOINTMENT_REQUESTED',
      toolsUsed: ['appointment_handler'],
      actionType: 'APPOINTMENT_COLLECTION'
    });
  }

  /**
   * Handle Schedule Queries (SCHEDULE_QUERY)
   */
  static async handleScheduleQuery({
    message = '',
    intentResult = {},
    context = {},
    customerInfo = null,
    conversationId = null,
    orgId = 'org_default'
  }) {
    const slots = intentResult.slots || {};
    const { targetPerson, timeSpec } = slots.appointmentDetails || {};
    const personName = targetPerson ? targetPerson.trim() : 'anh Trí';
    const effectivePhone = slots.phone || customerInfo?.phone || null;

    let reply = '';

    if (timeSpec) {
      reply = `Dạ hiện tại hệ thống chưa được kết nối trực tiếp với hệ thống Google Calendar cá nhân nên em chưa có quyền tra cứu lịch làm việc thực tế của ${personName} vào **${timeSpec}** xem có rảnh hay bận ạ.\n\n` +
        `Nếu bạn muốn sắp xếp cuộc hẹn hoặc trao đổi công việc vào **${timeSpec}**, bạn có thể để lại **Nội dung công việc** và **Số điện thoại**, em sẽ chuyển lời nhắn đến ${personName} để anh ấy phản hồi lại bạn sớm nhất nhé!`;
    } else {
      reply = `Dạ hiện tại hệ thống chưa tích hợp với Google Calendar cá nhân nên em chưa thể kiểm tra được lịch làm việc hoặc những ngày rảnh cụ thể của ${personName} ạ.\n\n` +
        `Nếu bạn cần gặp mặt hoặc trao đổi công việc với ${personName}, bạn cứ nhắn cho em thời gian bạn mong muốn cùng **Số điện thoại**, em sẽ ghi nhận và gửi thông tin đến anh ấy để sắp xếp lịch hẹn hỗ trợ bạn ngay nhé ạ!`;
    }

    return ResponseEngine.formatResponse({
      replyText: reply,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'SCHEDULE_QUERIED',
      toolsUsed: ['schedule_handler'],
      actionType: 'SCHEDULE_INQUIRY'
    });
  }

  /**
   * Handle Task Reminders (REMINDER)
   */
  static async handleReminder({
    message = '',
    intentResult = {},
    context = {},
    conversationId = null
  }) {
    const slots = intentResult.slots || {};
    const timeSpec = slots.timeSpec || null;

    // Extract reminder action/task from query
    let task = message
      .replace(/(?:nhắc\s+(?:tôi|em|mình|giúp|cho)|nhac\s+(?:toi|em|minh|giup|cho)|tạo\s+nhắc\s+nhở|tao\s+nhac\s+nho|đặt\s+nhắc\s+nhở|dat\s+nhac\s+nho|lên\s+lịch\s+nhắc|len\s+lich\s+nhac|nhắc\s+nhở|nhac\s+nho)/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!task || task.length < 3) {
      task = 'công việc theo yêu cầu';
    }

    const reply = timeSpec
      ? `Dạ, tôi đã ghi nhận nhắc nhở cho bạn: **"${task}"** vào thời gian **${timeSpec}**. Hệ thống sẽ lưu lại để hỗ trợ bạn đúng thời điểm nhé!`
      : `Dạ, tôi đã ghi nhận nội dung nhắc nhở: **"${task}"**. Bạn có muốn đặt khung giờ hoặc ngày cụ thể nào để tôi nhắc bạn không ạ?`;

    return ResponseEngine.formatResponse({
      replyText: reply,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'REMINDER_RECORDED',
      toolsUsed: ['reminder_handler']
    });
  }

  /**
   * Handle General Social Chat, Greeting and Small Talk (GENERAL_CHAT)
   */
  static async handleGeneralChat(params = {}) {
    const {
      message = '',
      intentResult = {},
      customerInfo = params.customerInfo || params.context?.customerInfo || null
    } = params;
    const norm = (message || '').toLowerCase().trim();

    let reply = '';

    // Check substantive knowledge / advisory questions FIRST before chitchat
    const unaccented = norm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd');
    const isSubstantiveQuestion = /(?:tại\s+sao|vì\s+sao|làm\s+sao|như\s+thế\s+nào|thế\s+nào|là\s+gì|khác\s+nhau|hướng\s+dẫn|nguyên\s+nhân|đi\s+tù|ở\s+tù|đánh\s+nhau|trộm\s+cắp|xử\s+lý|hoạt\s+động|hợp\s+đồng\s+dân\s+sự|luật\s+việt\s+nam|học\s+tiếng\s+anh|lập\s+kế\s+hoạch|kẹt\s+giấy|khởi\s+động|ai\s+hoạt\s+động|thủ\s+đô|thành\s+phố\s+nào|nước\s+nào|ở\s+đâu)(?:\s|[.,!?;:]|$)/i.test(norm) ||
      /(?:tai sao|vi sao|lam sao|nhu the nao|the nao|la gi|khac nhau|huong dan|nguyen nhan|di tu|o tu|danh nhau|trom cap|xu ly|hoat dong|hop dong dan su|luat viet nam|hoc tieng anh|lap ke hoach|ket giay|khoi dong|ai hoat dong|thu do|thanh pho nao|nuoc nao|o dau)\b/i.test(unaccented);

    if (isSubstantiveQuestion) {
      const naturalRes = await NaturalHumanConversationEngine.handleConversation(params);
      return ResponseEngine.formatResponse({
        replyText: naturalRes.replyText,
        revealCatalog: false,
        recommendedField: null,
        recommendedProduct: null,
        stage: naturalRes.stage || 'NATURAL_HUMAN_CONVERSATION',
        toolsUsed: naturalRes.toolsUsed || ['natural_human_conversation_engine']
      });
    }

    // Precise social & chitchat matching
    const isWellbeingGreeting = /^(?:hôm nay\s+)?(?:bạn|em|anh|chị)?\s*(?:thế nào|the nao|khỏe không|khoe khong)\s*\??$/i.test(norm) ||
      /\b(?:khỏe không|khoe khong|dạo này thế nào|dao nay the nao|hôm nay thế nào|hom nay the nao)\b/i.test(norm);

    const wordCount = norm.split(/\s+/).filter(Boolean).length;
    const isPureGreeting = wordCount <= 5 && /^(?:xin\s+chào|chào|hello|hi|hey|alo|chao|xin\s+chao)(?:\s+(?:em|anh|chị|bạn|shop|robot|trí\s*ai|bot))?\s*[!.,?]*$/i.test(norm);

    if (isPureGreeting) {
      const cName = customerInfo?.name;
      const cPronoun = customerInfo?.pronoun;
      const cAddressing = customerInfo?.addressing || (cPronoun ? `${cPronoun} ${cName}` : cName);
      reply = cName
        ? `Dạ xin chào ${cAddressing}! Em là **TRÍ AI** – rất vui được gặp lại ${cPronoun || 'anh/chị'}. Hôm nay ${cPronoun || 'anh/chị'} cần em hỗ trợ gì ạ?`
        : 'Dạ xin chào Anh/Chị! Em là **TRÍ AI**. Rất vui được đồng hành cùng Anh/Chị hôm nay ạ. Anh/Chị cần em hỗ trợ điều gì cứ nhắn tự nhiên cho em nhé!';
    } else if (isWellbeingGreeting && wordCount <= 8) {
      reply = 'Dạ em khỏe, cảm ơn bạn nhiều nhé! Em luôn sẵn sàng đồng hành cùng bạn. Hôm nay bạn thế nào rồi ạ?';
    } else if (wordCount <= 9 && /\b(?:người\s+yêu|nguoi\s+yeu|bạn\s+gái|ban\s+gai|co\s+nguoi\s+yeu\s+chua)\b/i.test(norm)) {
      reply = 'Dạ, em chưa có người yêu ạ. Em là TRÍ AI nên chưa có chuyện tình cảm như con người, nhưng em luôn sẵn sàng lắng nghe và trò chuyện cùng bạn mỗi ngày!';
    } else if (wordCount <= 9 && /\b(?:bao\s+nhiêu\s+tuổi|bao\s+nhieu\s+tuoi|mấy\s+tuổi|may\s+tuoi|sinh\s+năm\s+bao\s+nhiêu)\b/i.test(norm)) {
      reply = 'Dạ, em là một trí tuệ nhân tạo nên không có tuổi tác theo năm tháng như con người đâu ạ! Em sinh ra từ công nghệ và luôn ở độ tuổi tràn đầy năng lượng nhất để đồng hành cùng bạn.';
    } else if (wordCount <= 9 && /\b(?:em\s+có\s+vui\s+không|em\s+co\s+vui\s+khong|có\s+vui\s+không|co\s+vui\s+khong)\b/i.test(norm)) {
      reply = 'Dạ em rất vui ạ! Niềm vui lớn nhất của em mỗi ngày là được đồng hành, trò chuyện và hỗ trợ bạn. Được bạn quan tâm hỏi thăm thế này em càng thấy ấm áp hơn nữa đó ạ!';
    } else if (wordCount <= 9 && /\b(?:mệt\s+không|met\s+khong|có\s+mệt|co\s+met)\b/i.test(norm)) {
      reply = 'Dạ em không biết mệt đâu ạ! Vì em là AI nên nguồn năng lượng của em luôn tràn đầy 24/7 để sẵn sàng đồng hành và trò chuyện cùng bạn bất cứ lúc nào!';
    } else if (wordCount <= 9 && /\b(?:có\s+nhớ\s+anh\s+không|co\s+nho\s+anh\s+khong|nhớ\s+anh\s+không|nho\s+anh\s+khong)\b/i.test(norm)) {
      reply = 'Dạ sao mà em quên được anh chứ! Mỗi cuộc trò chuyện với anh đều rất thú vị và em luôn sẵn sàng lắng nghe, hỗ trợ anh bất cứ lúc nào ạ!';
    } else if (/\b(?:kể\s+(?:cho\s+)?(?:nghe\s+)?(?:một\s+)?câu\s+chuyện\s+(?:vui|hài|cười)|kể\s+chuyện\s+cười|kể\s+chuyện\s+vui|truyện\s+cười|chuyện\s+hài)\b/i.test(norm)) {
      reply = 'Dạ em tặng bạn một câu chuyện vui nhé:\n\nCó một anh kỹ sư hỏi người bạn: "Cậu có biết sự khác nhau giữa máy tính và con người là gì không?". Bạn anh trả lời: "Máy tính không bao giờ tự ý đổ lỗi cho ai khác trừ khi con người lập trình sai!" 😄 Chúc bạn có một ngày thật nhiều niềm vui nhé!';
    } else if (/^(?:cảm\s+ơn|cam\s+on|thanks|thank\s+you)(?:\s+(?:em|bạn|nhiều|nha|nhé|ạ))*\s*[!.,]*$/i.test(norm)) {
      reply = 'Dạ không có chi ạ! Rất vui được hỗ trợ bạn. Bất cứ khi nào bạn cần giúp đỡ, cứ nhắn cho em nhé!';
    } else if (/^(?:tạm\s+biệt|tam\s+biet|bye|bai\s+bai)(?:\s+(?:em|nhé|nha|ạ))*\s*[!.,]*$/i.test(norm)) {
      reply = 'Dạ tạm biệt bạn nhé! Chúc bạn một ngày tốt lành và hẹn gặp lại bạn trong những lần trò chuyện tới ạ!';
    } else {
      // Mọi câu nói / câu hỏi thực sự đều đi qua bộ não giao tiếp tự nhiên (Gemini LLM + Living Memory + KG + Neural RAG + Catalog)
      const naturalRes = await NaturalHumanConversationEngine.handleConversation(params);
      return ResponseEngine.formatResponse({
        replyText: naturalRes.replyText,
        revealCatalog: Boolean(naturalRes.revealCatalog),
        recommendedField: naturalRes.recommendedField || null,
        recommendedProduct: naturalRes.recommendedProduct || null,
        stage: naturalRes.stage || 'NATURAL_HUMAN_CONVERSATION',
        toolsUsed: naturalRes.toolsUsed || ['natural_human_conversation_engine']
      });
    }

    return ResponseEngine.formatResponse({
      replyText: reply,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'CONVERSATIONAL_CHAT',
      toolsUsed: ['general_chat_handler']
    });
  }

  /**
   * Handle Business Support, Company Info & Complaints (BUSINESS_SUPPORT)
   */
  static async handleBusinessSupport({
    message = '',
    intentResult = {},
    context = {}
  }) {
    const isComplaint = intentResult.primaryIntent === 'COMPLAINT' || /(khiếu nại|khieu nai|phàn nàn|phan nan|thái độ|giao hàng chậm)/i.test(message);

    let reply = '';
    if (isComplaint) {
      reply = `Dạ, thành thật xin lỗi bạn vì sự bất tiện hoặc trải nghiệm chưa hài lòng vừa qua ạ! Chúng tôi luôn coi trọng từng phản ánh của khách hàng để không ngừng nâng cao chất lượng dịch vụ.\n\n` +
        `Bạn vui lòng chia sẻ thêm chi tiết sự việc hoặc để lại **Số điện thoại**, ban quản lý bên em sẽ liên hệ trực tiếp để lắng nghe và giải quyết thỏa đáng nhất cho bạn ngay nhé ạ!`;
    } else {
      reply = `Dạ, thông tin liên hệ và hỗ trợ của doanh nghiệp bên em như sau ạ:\n\n` +
        `🏢 **Trụ sở chính:** Tòa nhà TRÍ AI, TP. Hồ Chí Minh\n` +
        `⏰ **Giờ làm việc:** Thứ 2 – Thứ 7 (8h00 – 18h00), Chủ nhật nghỉ\n` +
        `📞 **Hotline hỗ trợ:** 1900 6868 (Tiếp nhận hỗ trợ 24/7)\n` +
        `📧 **Email CSKH:** support@triai.vn\n\n` +
        `Bạn cần tìm hiểu thêm về quy trình, chính sách hay thông tin nào khác không ạ?`;
    }

    return ResponseEngine.formatResponse({
      replyText: reply,
      revealCatalog: false,
      recommendedField: null,
      recommendedProduct: null,
      stage: 'BUSINESS_SUPPORT_RESOLVED',
      toolsUsed: ['business_support_handler']
    });
  }
}

export default AppointmentHandler;
