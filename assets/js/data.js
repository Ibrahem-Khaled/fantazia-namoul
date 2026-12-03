/**
 * Fantazia Namoul — Static Configuration & Domain Data
 * Classic script (works on both file:// local preview and https:// GitHub Pages).
 */
(function (global) {
    'use strict';

    global.FANTAZIA_DATA = Object.freeze({
        DOWNLOAD_CONFIG: {
            version: 'v1.0',
            fileSize: '24 MB',
            minAndroid: 'Android 8.0+',
            // ضع رابط ملف الـ APK المباشر هنا (مثال: رابط GitHub Releases) عند رفعه
            directUrl: '',
            mirrorUrl: '',
        },
        MOMENTS_DATA: {
            m12: {
                min: "MIN 12'",
                score: 7,
                delta: '+5 GOAL',
                title: 'هدف حاسم من داخل المنطقة',
                formula: '2 (BASE) + 5 (GOAL)',
                ringOffset: 360,
            },
            m39: {
                min: "MIN 39'",
                score: 10,
                delta: '+3 ASSIST',
                title: 'تمريرة مفتاحية وأسيست',
                formula: '7 + 3 (ASSIST)',
                ringOffset: 300,
            },
            m64: {
                min: "MIN 64'",
                score: 14,
                delta: '+4 CLEAN',
                title: 'كلين شيت صلب',
                formula: '10 + 4 (CLEAN SHEET)',
                ringOffset: 215,
            },
            m88: {
                min: "MIN 88'",
                score: 17,
                delta: '+3 BONUS',
                title: 'بونص رجل المباراة',
                formula: '14 + 3 (MOTM BONUS)',
                ringOffset: 145,
            },
            cap: {
                min: "FT 90'",
                score: 34,
                delta: '×2 CAPTAIN',
                title: 'تفعيل شارة الكابتن (×2)',
                formula: '17 × 2 (CAPTAIN MULTIPLIER)',
                ringOffset: 25,
            },
        },
        INITIAL_SQUAD: [
            {
                id: 'fwd1',
                x: 195,
                y: 88,
                pos: 'FWD • مهاجم',
                name: 'كريم المنصور',
                basePts: 12,
                stat: 'هدفين + بونص رجل المباراة',
                bench: { name: 'يوسف السعيد', basePts: 9, stat: 'هدف + صناعة هدف' },
            },
            {
                id: 'fwd2',
                x: 365,
                y: 88,
                pos: 'FWD • مهاجم',
                name: 'طارق جمال',
                basePts: 8,
                stat: 'هدف + مشاركة كاملة',
                bench: { name: 'عمر فتحي', basePts: 11, stat: 'هدفين في الشوط الثاني' },
            },
            {
                id: 'mid1',
                x: 180,
                y: 188,
                pos: 'MID • خط وسط',
                name: 'أحمد زكي',
                basePts: 9,
                stat: 'أسيست + 3 تمريرات مفتاحية',
                bench: { name: 'مروان عادل', basePts: 7, stat: 'أسيست + استخلاصات' },
            },
            {
                id: 'mid2',
                x: 380,
                y: 188,
                pos: 'MID • خط وسط',
                name: 'سيف الدين',
                basePts: 6,
                stat: 'مشاركة + كلين شيت',
                bench: { name: 'حسام حسن', basePts: 10, stat: 'هدف من تسديدة بعيدة' },
            },
            {
                id: 'def1',
                x: 160,
                y: 288,
                pos: 'DEF • مدافع',
                name: 'مصطفى بدر',
                basePts: 7,
                stat: 'كلين شيت + بونص دفاعي',
                bench: { name: 'رامي نبيل', basePts: 5, stat: 'مشاركة + اعتراضات' },
            },
            {
                id: 'def2',
                x: 400,
                y: 288,
                pos: 'DEF • مدافع',
                name: 'خالد صبري',
                basePts: 6,
                stat: 'كلين شيت صلب',
                bench: { name: 'زياد طارق', basePts: 8, stat: 'كلين شيت + أسيست' },
            },
            {
                id: 'gk1',
                x: 280,
                y: 372,
                pos: 'GK • حارس مرمى',
                name: 'محمود الشناوي',
                basePts: 8,
                stat: 'كلين شيت + 4 تصديات حاسمة',
                bench: { name: 'علي لطفي', basePts: 6, stat: 'كلين شيت' },
            },
        ],
        STANDINGS_DATA: {
            gw14: [
                { rank: 1, name: 'تشكيلة الصقور', manager: 'أحمد مجدي', gw: 62, total: 914, move: 'same' },
                { rank: 2, name: 'كتيبة نامول', manager: 'يوسف طارق', gw: 58, total: 908, move: 'up' },
                { rank: 3, name: 'ملوك التكتيك', manager: 'إسلام خالد', gw: 54, total: 899, move: 'down' },
                { rank: 4, name: 'المرتدة السريعة', manager: 'عمر شريف', gw: 65, total: 891, move: 'up' },
                { rank: 5, name: 'أسياد الملعب', manager: 'محمود عادل', gw: 49, total: 878, move: 'down' },
            ],
            gw15: [
                { rank: 1, name: 'كتيبة نامول', manager: 'يوسف طارق', gw: 84, total: 992, move: 'up' },
                { rank: 2, name: 'المرتدة السريعة', manager: 'عمر شريف', gw: 79, total: 970, move: 'up' },
                { rank: 3, name: 'تشكيلة الصقور', manager: 'أحمد مجدي', gw: 51, total: 965, move: 'down' },
                { rank: 4, name: 'ملوك التكتيك', manager: 'إسلام خالد', gw: 64, total: 963, move: 'down' },
                { rank: 5, name: 'أسياد الملعب', manager: 'محمود عادل', gw: 71, total: 949, move: 'same' },
            ],
        },
    });
})(window);
