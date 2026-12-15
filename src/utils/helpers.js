import { push, ref, set } from 'firebase/database';
import { db } from '../config/firebase';

export async function logChronicle({ empire = 'BOTH', category = 'STATE', title, description }) {
  try {
    const newRef = push(ref(db, 'chronicles'));
    await set(newRef, {
      id: newRef.key,
      empire,
      category,
      title,
      description,
      createdAt: Date.now(),
    });
  } catch (err) {
    console.error('Failed to write chronicle:', err);
  }
}

export async function sendNotification(targetUid, { type = 'SYSTEM', title, message, link = '/dashboard' }) {
  if (!targetUid) return;
  try {
    const newRef = push(ref(db, `notifications/${targetUid}`));
    await set(newRef, {
      id: newRef.key,
      type,
      title,
      message,
      link,
      read: false,
      createdAt: Date.now(),
    });
  } catch (err) {
    console.error('Failed to send notification:', err);
  }
}

export function generateCitizenId(empire = 'CE', usersMap = {}) {
  const year = new Date().getFullYear();
  const prefix = `${empire}-${year}-`;
  let maxSeq = 0;
  Object.values(usersMap || {}).forEach((u) => {
    if (u?.citizenId && u.citizenId.startsWith(prefix)) {
      const num = parseInt(u.citizenId.replace(prefix, ''), 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  });
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function generatePassportNumber(empire = 'CE', usersMap = {}) {
  const prefix = `P-${empire}-`;
  let maxSeq = 0;
  Object.values(usersMap || {}).forEach((u) => {
    if (u?.passportNo && u.passportNo.startsWith(prefix)) {
      const num = parseInt(u.passportNo.replace(prefix, ''), 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  });
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function generateServiceNumber(empire = 'CE', usersMap = {}) {
  const prefix = `MIL-${empire}-`;
  let maxSeq = 0;
  Object.values(usersMap || {}).forEach((u) => {
    if (u?.military?.serviceNo && u.military.serviceNo.startsWith(prefix)) {
      const num = parseInt(u.military.serviceNo.replace(prefix, ''), 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  });
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function getEmpireLabel(code) {
  if (code === 'CE') return '大張帝國 (CE)';
  if (code === 'WE') return '大吳帝國 (WE)';
  return '雙帝國聯合 (CE & WE)';
}
