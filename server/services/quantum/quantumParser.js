/**
 * TRÍ AI - QUANTUM CONTENT PARSER
 * Extracts discrete Q1-Q5 cognitive reasoning blocks from AI response text.
 */

export function parseQuantumContent(text = '') {
  if (!text || typeof text !== 'string') return null;

  // Check if message contains Quantum headers
  const hasQuantumHeader = /(?:Phân Tích Đa Giả Thuyết.*\(Q1\)|Suy Luận Nhân Quả.*\(Q2\)|Góc Nhìn Phản Biện.*\(Q3|Kiểm Chứng Dữ Kiện.*\(Q4\)|Tối Ưu Hóa Quyết Định.*\(Q5)/i.test(text);

  if (!hasQuantumHeader) return null;

  // Split on section separator
  const rawSections = text.split(/(?:\n\n---\n\n|\n---\n)/);
  const blocks = [];
  const standardParts = [];

  for (const raw of rawSections) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (/\(Q1\)/i.test(trimmed) || /Đa Giả Thuyết/i.test(trimmed)) {
      blocks.push({
        id: 'q1',
        name: 'Q1 – Đa Giả Thuyết',
        subtitle: 'Multi-Hypothesis Engine',
        badge: 'Phân tích đa chiều',
        color: 'cyan',
        borderClass: 'border-cyan-500/40',
        bgClass: 'bg-cyan-950/30',
        textClass: 'text-cyan-300',
        badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        content: trimmed.replace(/^.*\(Q1\)[^\n]*\n*/i, '').trim()
      });
    } else if (/\(Q2\)/i.test(trimmed) || /Nhân Quả/i.test(trimmed)) {
      blocks.push({
        id: 'q2',
        name: 'Q2 – Chuỗi Nhân Quả Sâu',
        subtitle: 'Deep Causal DAG Reasoning',
        badge: 'Cơ chế vận hành',
        color: 'purple',
        borderClass: 'border-purple-500/40',
        bgClass: 'bg-purple-950/30',
        textClass: 'text-purple-300',
        badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        content: trimmed.replace(/^.*\(Q2\)[^\n]*\n*/i, '').trim()
      });
    } else if (/\(Q3/i.test(trimmed) || /Phản Biện/i.test(trimmed)) {
      blocks.push({
        id: 'q3',
        name: 'Q3 – Phản Biện Độc Lập',
        subtitle: 'Adversarial Review (Red-Team)',
        badge: 'Lỗi logic & Rủi ro',
        color: 'rose',
        borderClass: 'border-rose-500/40',
        bgClass: 'bg-rose-950/30',
        textClass: 'text-rose-300',
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        content: trimmed.replace(/^.*\(Q3[^\n]*\)[^\n]*\n*/i, '').trim()
      });
    } else if (/\(Q4\)/i.test(trimmed) || /Kiểm Chứng/i.test(trimmed)) {
      const isVerified = /VERIFIED|✅|đã được đối chiếu/i.test(trimmed);
      blocks.push({
        id: 'q4',
        name: 'Q4 – Kiểm Chứng Căn Cứ',
        subtitle: 'Evidence Verification Engine',
        badge: isVerified ? 'ĐÃ KIỂM CHỨNG' : 'CẦN THÊM CĂN CỨ',
        color: isVerified ? 'emerald' : 'amber',
        borderClass: isVerified ? 'border-emerald-500/40' : 'border-amber-500/40',
        bgClass: isVerified ? 'bg-emerald-950/30' : 'bg-amber-950/30',
        textClass: isVerified ? 'text-emerald-300' : 'text-amber-300',
        badgeClass: isVerified ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        content: trimmed.replace(/^.*\(Q4\)[^\n]*\n*/i, '').trim()
      });
    } else if (/\(Q5/i.test(trimmed) || /Tối Ưu Hóa Quyết Định/i.test(trimmed)) {
      blocks.push({
        id: 'q5',
        name: 'Q5 – Tối Ưu Quyết Định',
        subtitle: 'Decision Matrix Optimization',
        badge: 'Xếp hạng khuyến nghị',
        color: 'amber',
        borderClass: 'border-amber-500/40',
        bgClass: 'bg-amber-950/30',
        textClass: 'text-amber-300',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        content: trimmed.replace(/^.*\(Q5[^\n]*\)[^\n]*\n*/i, '').trim()
      });
    } else {
      standardParts.push(trimmed);
    }
  }

  return {
    blocks,
    standardText: standardParts.join('\n\n')
  };
}

export default parseQuantumContent;
