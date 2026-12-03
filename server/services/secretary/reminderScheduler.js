/**
 * REMINDER SCHEDULER – BỘ LẬP LỊCH THÔNG BÁO CHẠY NGẦM BACKEND
 * (BOTCHAT BRAIN 2.1 – THƯ KÝ RIÊNG CỦA ANH)
 * 
 * Rules:
 * - Chạy ngầm 24/7 ở Server, không phụ thuộc trình duyệt hay client JS timer.
 * - Múi giờ Asia/Ho_Chi_Minh.
 * - Quét định kỳ mỗi 15 giây.
 * - Chống gửi thông báo trùng lặp (Idempotent: PENDING -> FIRED).
 * - Tự động tạo bản ghi trong `owner_notifications`.
 */

import { SmartSchedulerDaemon } from '../assistant/smartSchedulerDaemon.js';

export class ReminderScheduler {
  /**
   * Deprecated duplicate poller: delegates cleanly to unified SmartSchedulerDaemon
   * so Web Admin + Telegram alerts never race on `owner_reminders`.
   */
  static start(intervalMs = 15000) {
    return SmartSchedulerDaemon.start(intervalMs);
  }

  static stop() {
    return SmartSchedulerDaemon.stop();
  }

  static async checkAndFireReminders() {
    return await SmartSchedulerDaemon.runCycle();
  }
}

export default ReminderScheduler;
