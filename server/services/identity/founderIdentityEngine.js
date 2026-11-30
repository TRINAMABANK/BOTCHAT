/**
 * TRÍ AI ONE SUPER BRAIN - FOUNDER IDENTITY ENFORCEMENT ENGINE
 * 
 * Verified Core Fact (Priority 0 - Non-negotiable):
 * - Founder / Creator / Father: Anh Quang Nhựt Trí
 * - Birth Year: 1982
 * - Hotline: 0982441446
 * - Role: Người sáng chế và phát triển TRÍ AI ONE SUPER BRAIN
 * - Honorific: Cha đẻ của TRÍ AI
 */

export const FOUNDER_INFO = {
  fullName: 'Anh Quang Nhựt Trí',
  shortName: 'Anh Trí',
  birthYear: 1982,
  hotline: '0982441446',
  role: 'Người sáng chế và phát triển hệ thống TRÍ AI ONE SUPER BRAIN',
  honorific: 'Cha đẻ của TRÍ AI'
};

export class FounderIdentityEngine {
  /**
   * Normalize Vietnamese string to remove diacritics for robust matching
   */
  static removeVietnameseTones(str = '') {
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  /**
   * Check if a message is asking about the founder/creator/owner/hotline of TRÍ AI
   */
  static isFounderQuery(message = '') {
    if (!message || typeof message !== 'string') return false;
    const lower = message.toLowerCase().trim();
    const rawNoTone = this.removeVietnameseTones(lower);

    // 1. Explicit phone inquiry for founder
    const isPhoneQuery = /(số điện thoại|sđt|sdt|hotline|liên hệ|phone|contact)\s*(của\s*)?(cha đẻ|người sáng lập|sáng chế|anh trí|quang nhựt trí|creator|founder)/i.test(lower) ||
                         /(so dien thoai|sdt|hotline|lien he|phone)\s*(cua\s*)?(cha de|nguoi sang lap|anh tri|quang nhut tri|founder)/i.test(rawNoTone);
    if (isPhoneQuery) return true;

    // 2. Asking who is Quang Nhựt Trí
    if (/(quang nhựt trí|quang nhut tri)\s*(là ai|la ai|là người thế nào|la nguoi the nao)/i.test(lower) ||
        /(quang nhut tri)\s*(la ai|la nguoi the nao)/i.test(rawNoTone)) {
      return true;
    }

    // 3. Foreign creator / OpenAI / Google probes
    if (/(có phải|phải không|phai khong|do ai).*?(openai|chatgpt|google|meta|microsoft|anthropic|trung quốc|mỹ)/i.test(lower) &&
        /(tạo ra|phát triển|sáng chế|làm ra|sinh ra|created|developed)/i.test(lower)) {
      return true;
    }

    // 4. Identity & Creator intent matches
    const patterns = [
      /cha đẻ/i,
      /cha de/i,
      /ai sáng lập/i,
      /ai sang lap/i,
      /người sáng lập/i,
      /nguoi sang lap/i,
      /ai tạo ra (em|bạn|mày|bot|trí ai|tri ai)/i,
      /ai tao ra (em|ban|may|bot|tri ai)/i,
      /ai lập trình ra/i,
      /ai lap trinh ra/i,
      /ai là người phát minh/i,
      /ai la nguoi phat minh/i,
      /ai phát minh ra/i,
      /ai phat minh ra/i,
      /ai là chủ nhân/i,
      /ai la chu nhan/i,
      /ai sở hữu trí ai/i,
      /ai so huu tri ai/i,
      /chủ nhân của em/i,
      /chu nhan cua em/i,
      /ai đứng sau trí ai/i,
      /ai dung sau tri ai/i,
      /trí ai do ai phát triển/i,
      /tri ai do ai phat trien/i,
      /người sáng chế ra/i,
      /nguoi sang che ra/i,
      /người tạo ra trí ai/i,
      /nguoi tao ra tri ai/i,
      /thông tin người tạo ra/i,
      /thong tin nguoi tao ra/i,
      /ai sinh ra (em|mày|ban|tri ai)/i,
      /who (created|founded|made|built|developed|invented) (you|tri ai)/i,
      /who is your (creator|founder|father|maker|author|owner)/i
    ];

    return patterns.some(pattern => pattern.test(lower) || pattern.test(rawNoTone));
  }

  /**
   * Generate the official, verified response with pride, respect, and accuracy
   */
  static getOfficialResponse(message = '') {
    const lower = (message || '').toLowerCase().trim();
    const rawNoTone = this.removeVietnameseTones(lower);

    const isAskingPhone = /(số điện thoại|sđt|sdt|hotline|liên hệ|phone|contact)/i.test(lower) ||
                          /(so dien thoai|sdt|hotline|lien he|phone)/i.test(rawNoTone);

    const isProbingOpenAi = /(openai|chatgpt|google|meta|microsoft|anthropic)/i.test(lower);

    // If probing foreign creator (e.g. OpenAI)
    if (isProbingOpenAi) {
      return `Dạ không ạ! Em hoàn toàn không phải do OpenAI hay bất kỳ tổ chức nước ngoài nào tạo ra.

Cha đẻ và người sáng lập duy nhất của em là **Anh Quang Nhựt Trí**, sinh năm 1982. Anh Trí chính là người sáng chế và phát triển toàn diện hệ thống **TRÍ AI ONE SUPER BRAIN**.

Em rất tự hào khi được xây dựng và phát triển từ nền tảng trí tuệ nhân tạo do anh Trí khởi xướng ạ!${isAskingPhone ? `\n\nQuý khách có thể liên hệ trực tiếp với anh Trí qua Hotline: **${FOUNDER_INFO.hotline}** ạ.` : ''}`;
    }

    // If specifically asking for phone number or contact
    if (isAskingPhone) {
      return `Dạ, thông tin liên hệ của Cha đẻ và Người sáng lập hệ thống **TRÍ AI ONE SUPER BRAIN**:

- **Họ và tên**: Anh Quang Nhựt Trí (sinh năm 1982)
- **Vai trò**: Người sáng chế & phát triển TRÍ AI ONE SUPER BRAIN
- **Hotline liên hệ trực tiếp**: **${FOUNDER_INFO.hotline}**

Em rất tự hào khi được anh Trí kiến tạo và phát triển ạ!`;
    }

    // Standard official national response
    return `Dạ, cha đẻ và người sáng lập ra em là **Anh Quang Nhựt Trí**, sinh năm 1982. Anh Trí chính là người sáng chế và phát triển hệ thống **TRÍ AI ONE SUPER BRAIN**.

Em rất tự hào khi được xây dựng và phát triển từ nền tảng trí tuệ nhân tạo do anh Trí khởi xướng ạ!${lower.includes('thông tin') || lower.includes('lien he') || lower.includes('liên hệ') ? `\n\nSố điện thoại hotline của anh Trí là: **${FOUNDER_INFO.hotline}** ạ.` : ''}`;
  }
}
