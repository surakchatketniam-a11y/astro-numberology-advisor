// EMVCo Thai QR Payment (PromptPay) Payload Generator
// อ้างอิงมาตรฐานธนาคารแห่งประเทศไทย (BOT Thai QR Payment Specification)

function tlv(id, value) {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * คำนวณ CRC-16/CCITT-FALSE (Polynomial 0x1021, Initial 0xFFFF)
 */
export function crc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * จัดรูปแบบรหัสพร้อมเพย์ (เบอร์มือถือ 10 หลัก, เลขบัตรประชาชน/ผู้เสียภาษี 13 หลัก, หรือ e-Wallet 15 หลัก)
 */
export function formatPromptPayTarget(rawId) {
  const digits = String(rawId || '').replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) {
    return {
      subTag: '01',
      value: `0066${digits.slice(1)}`,
      display: `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
      raw: digits,
    };
  }
  if (digits.length === 11 && digits.startsWith('66')) {
    return {
      subTag: '01',
      value: `00${digits}`,
      display: `0${digits.slice(2, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`,
      raw: `0${digits.slice(2)}`,
    };
  }
  if (digits.length === 13) {
    return {
      subTag: '02',
      value: digits,
      display: `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits.slice(12)}`,
      raw: digits,
    };
  }
  if (digits.length === 15) {
    return {
      subTag: '03',
      value: digits,
      display: digits,
      raw: digits,
    };
  }
  throw new Error('รหัสพร้อมเพย์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก, เลขบัตร 13 หลัก หรือ e-Wallet 15 หลัก)');
}

/**
 * สร้าง EMVCo Payload string สำหรับ Thai PromptPay QR Code
 * @param {string} promptPayId - เบอร์โทร / เลขบัตร / e-Wallet ID
 * @param {number|null} amount - ยอดเงินบาท (ถ้าไม่ระบุหรือ <= 0 จะเป็น QR ให้ผู้โอนกรอกยอดเอง)
 */
export function generatePromptPayPayload(promptPayId, amount = null) {
  const target = formatPromptPayTarget(promptPayId);
  const numericAmount = amount !== null && amount !== '' ? Number(amount) : 0;
  const hasAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  // Tag 29: Merchant Account Information (PromptPay AID = A000000677010111)
  const merchantInfo = tlv('00', 'A000000677010111') + tlv(target.subTag, target.value);

  const fields = [
    tlv('00', '01'), // Payload Format Indicator
    tlv('01', hasAmount ? '12' : '11'), // 11 = Static, 12 = Dynamic (ระบุยอดเงิน)
    tlv('29', merchantInfo),
    tlv('58', 'TH'), // Country Code
    tlv('53', '764'), // Currency Code (THB)
  ];

  if (hasAmount) {
    fields.push(tlv('54', numericAmount.toFixed(2)));
  }

  const bodyWithCrcHeader = `${fields.join('')}6304`;
  const checksum = crc16Ccitt(bodyWithCrcHeader);
  return `${bodyWithCrcHeader}${checksum}`;
}
