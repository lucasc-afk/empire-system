import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { get, onValue, ref, set, update } from 'firebase/database';
import { auth, db } from '../config/firebase';
import { ENV } from '../config/env';
import {
  DEFAULT_CONFIG,
  DEFAULT_LAWS,
  DEFAULT_MAP_MARKERS,
  DEFAULT_SHOP_ITEMS,
} from '../config/defaults';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('BOTH'); // 'CE' | 'WE' | 'BOTH' (Super Admin God View)
  const [gatewayEmpire, setGatewayEmpire] = useState('CE'); // Selected empire before login

  const isSuperAdmin = authUser?.uid === ENV.SUPER_ADMIN_UID;

  // Bootstrap config & Super Admin profile if needed
  const ensureSuperAdminBootstrap = async (fbUser) => {
    if (!fbUser || fbUser.uid !== ENV.SUPER_ADMIN_UID) return;

    try {
      const configSnap = await get(ref(db, 'config'));
      if (!configSnap.exists()) {
        await set(ref(db, 'config'), DEFAULT_CONFIG);
      }
      const shopSnap = await get(ref(db, 'shopItems'));
      if (!shopSnap.exists()) {
        await set(ref(db, 'shopItems'), DEFAULT_SHOP_ITEMS);
      }
      const markerSnap = await get(ref(db, 'mapMarkers'));
      if (!markerSnap.exists()) {
        await set(ref(db, 'mapMarkers'), DEFAULT_MAP_MARKERS);
      }
      const lawsSnap = await get(ref(db, 'laws'));
      if (!lawsSnap.exists()) {
        await set(ref(db, 'laws'), DEFAULT_LAWS);
      }

      const userRef = ref(db, `users/${fbUser.uid}`);
      const userSnap = await get(userRef);
      if (!userSnap.exists()) {
        const now = Date.now();
        const adminProfile = {
          uid: fbUser.uid,
          username: 'emperor',
          email: fbUser.email || 'admin@ce.empire',
          empire: 'CE',
          dualCitizenship: true,
          status: 'ACTIVE',
          role: 'SUPER_ADMIN',
          displayName: '雙帝國至高統治者',
          birthDate: '1990-01-01',
          city: '帝都中央殿',
          genderNote: '最高元首',
          avatarUrl: '',
          bio: '大張帝國與大吳帝國唯一最高管理員・擁有御批與終極統治權。',
          citizenId: 'IMP-0001',
          passportNo: 'P-IMP-0001',
          officialTitle: '至高皇帝・聯合總司令',
          issuedAt: now,
          createdAt: now,
          balances: { CED: 100000, WED: 100000 },
          honorPoints: 9999,
          military: {
            branch: 'ROYAL_GUARD',
            rankId: 'rank_5',
            serviceNo: 'MIL-IMP-0001',
          },
          medals: ['medal_gold_star', 'medal_crimson_valor', 'medal_diplomat'],
          ownedItems: ['passport_black_gold', 'passport_crimson_royal', 'chat_glow_gold'],
          activePassportTheme: 'black-gold',
          activeChatGlow: 'glow-name-gold',
          customTitle: '至高元首',
          wanted: { active: false, reason: '', reward: 0 },
          criminalRecords: [],
          visasStamped: [],
        };
        await set(userRef, adminProfile);
        await set(ref(db, 'publicVerify/IMP-0001'), {
          citizenId: 'IMP-0001',
          uid: fbUser.uid,
          displayName: adminProfile.displayName,
          empire: 'BOTH',
          dualCitizenship: true,
          officialTitle: adminProfile.officialTitle,
          status: 'VALID',
          avatarUrl: '',
          city: adminProfile.city,
          issuedAt: now,
        });
      } else {
        const existing = userSnap.val();
        if (existing.status !== 'ACTIVE' || existing.role !== 'SUPER_ADMIN') {
          await update(userRef, {
            status: 'ACTIVE',
            role: 'SUPER_ADMIN',
            dualCitizenship: true,
          });
        }
      }
    } catch (err) {
      console.error('Super Admin bootstrap error:', err);
    }
  };

  useEffect(() => {
    let unsubProfile = null;
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      setAuthUser(fbUser);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setUserProfile(null);
        setLoading(false);
        return;
      }

      if (fbUser.uid === ENV.SUPER_ADMIN_UID) {
        await ensureSuperAdminBootstrap(fbUser);
      }

      const profileRef = ref(db, `users/${fbUser.uid}`);
      unsubProfile = onValue(
        profileRef,
        (snap) => {
          setUserProfile(snap.exists() ? snap.val() : null);
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const resolveVirtualEmail = (accountInput, empireCode) => {
    const trimmed = accountInput.trim();
    if (trimmed.includes('@')) {
      return trimmed;
    }
    const domain = empireCode === 'WE' ? '@we.empire' : '@ce.empire';
    return `${trimmed.toLowerCase()}${domain}`;
  };

  const loginWithAccount = async ({ account, password, empire }) => {
    const email = resolveVirtualEmail(account, empire);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (cred.user.uid === ENV.SUPER_ADMIN_UID) {
      await ensureSuperAdminBootstrap(cred.user);
    }
    return cred.user;
  };

  const registerCitizen = async ({
    account,
    password,
    empire,
    displayName,
    birthDate,
    city,
    genderNote,
    avatarUrl,
    bio,
  }) => {
    const email = resolveVirtualEmail(account, empire);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const fbUser = cred.user;
    const now = Date.now();

    if (fbUser.uid === ENV.SUPER_ADMIN_UID) {
      await ensureSuperAdminBootstrap(fbUser);
      return fbUser;
    }

    const newProfile = {
      uid: fbUser.uid,
      username: account.trim(),
      email,
      empire,
      dualCitizenship: false,
      status: 'PENDING',
      role: 'CITIZEN',
      displayName: displayName.trim(),
      birthDate,
      city: city.trim(),
      genderNote: genderNote.trim(),
      avatarUrl: avatarUrl || '',
      bio: bio.trim(),
      citizenId: '',
      passportNo: '',
      officialTitle: '入籍申請人',
      issuedAt: null,
      createdAt: now,
      balances: { CED: 0, WED: 0 },
      honorPoints: 100,
      military: {
        branch: 'NONE',
        rankId: '',
        serviceNo: '',
      },
      medals: [],
      ownedItems: [],
      activePassportTheme: 'default',
      activeChatGlow: '',
      customTitle: '',
      wanted: { active: false, reason: '', reward: 0 },
      criminalRecords: [],
      visasStamped: [],
    };

    await set(ref(db, `users/${fbUser.uid}`), newProfile);
    return fbUser;
  };

  const logout = async () => {
    await signOut(auth);
  };

  // Determine active visual empire context
  const activeEmpire = (() => {
    if (!authUser) return gatewayEmpire;
    if (isSuperAdmin) {
      return viewMode === 'WE' ? 'WE' : 'CE';
    }
    return userProfile?.empire || gatewayEmpire;
  })();

  return (
    <AuthContext.Provider
      value={{
        authUser,
        userProfile,
        loading,
        isSuperAdmin,
        viewMode,
        setViewMode,
        gatewayEmpire,
        setGatewayEmpire,
        activeEmpire,
        loginWithAccount,
        registerCitizen,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
