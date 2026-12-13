// Minimal English / Bangla UI dictionary. Missing keys fall back to English.
import { store } from './state.js';
const D = {
  en: { play: 'PLAY', garage: 'Garage', missions: 'Missions', map: 'Map', profile: 'Profile', wallet: 'Wallet', settings: 'Settings', modes: 'Game Modes', career: 'Career Mode', free: 'Free Ride', passenger: 'Passenger Mission', police: 'Traffic Police', challenge: 'Challenge Mode',
    go: 'GO', brake: 'BRAKE', rev: 'REV', resume: 'Resume', quit: 'Quit', paused: 'Paused', start: 'Start', sound: 'Sound', volume: 'Volume', quality: 'Graphics quality', camera: 'Driving camera', language: 'Language', controls: 'Steering control', buttons: 'Left / Right buttons', wheel: 'Virtual handlebar', lefty: 'Left-handed layout', sens: 'Steering sensitivity', weather: 'Weather', freeHint: 'Free ride — explore the avenue and the side streets', goMsg: 'Go! Drive safely 🛺', reset: 'Reset all progress',
    nsGo: 'N–S GO', ewGo: 'E–W GO', walk: 'WALK', shift: 'shift', flow: 'Flow', repair: 'Repair', damage: 'Damage' },
  bn: { play: 'খেলুন', garage: 'গ্যারেজ', missions: 'মিশন', map: 'মানচিত্র', profile: 'প্রোফাইল', wallet: 'ওয়ালেট', settings: 'সেটিংস', modes: 'গেম মোড', career: 'ক্যারিয়ার মোড', free: 'ফ্রি রাইড', passenger: 'যাত্রী মিশন', police: 'ট্রাফিক পুলিশ', challenge: 'চ্যালেঞ্জ মোড',
    go: 'চালান', brake: 'ব্রেক', rev: 'পিছনে', resume: 'চালিয়ে যান', quit: 'বের হন', paused: 'বিরতি', start: 'শুরু', sound: 'শব্দ', volume: 'ভলিউম', quality: 'গ্রাফিক্স মান', camera: 'ক্যামেরা', language: 'ভাষা', controls: 'স্টিয়ারিং কন্ট্রোল', buttons: 'বাম / ডান বোতাম', wheel: 'ভার্চুয়াল হ্যান্ডেল', lefty: 'বাম-হাতি লেআউট', sens: 'স্টিয়ারিং সংবেদনশীলতা', weather: 'আবহাওয়া', freeHint: 'ফ্রি রাইড — রাস্তা ও গলিতে ঘুরে দেখুন', goMsg: 'চলুন! সাবধানে চালান 🛺', reset: 'সব অগ্রগতি মুছুন',
    nsGo: 'উত্তর–দক্ষিণ', ewGo: 'পূর্ব–পশ্চিম', walk: 'পারাপার', shift: 'ডিউটি', flow: 'প্রবাহ', repair: 'মেরামত', damage: 'ক্ষতি' },
};
export const t = (k) => (D[store.data.settings.lang] && D[store.data.settings.lang][k]) || D.en[k] || k;
