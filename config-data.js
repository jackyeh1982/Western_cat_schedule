//*****// [可修改文字內容] 系統彈窗公告設定 (包含日期標籤、簡短摘要與點擊展開的詳細內容) //*****//
const CONFIG_ANNOUNCEMENT = {
    enabled: true,                           // true: 開啟自動彈窗 | false: 關閉自動彈窗 (仍可點右上角按鈕檢視)
    version: "2026-12-07-v2",                // 公告版本編號 (更新公告時請修改此字串，例如 v3)
    badge: "SYSTEM NOTICE",                  // 頂部英文小標籤
    updateDate: "2026/12/07 更新",           // 頂部更新日期標籤
    title: "最新消息與班表公告",              // 公告主標題
    items: [
        {
            date: "2026/12/06",              // 該則公告的日期標籤
            tag: "班表異動",
            tagColor: "emerald",                // 可選: cyan 青色 | pink 粉紅色 | amber 橙黃色 | emerald 翡翠綠
            summary: "板橋中正新週期班表與支援日期公告", // 未展開時顯示的簡短標題
            text: "目前排班週期為【板橋中正 12/06～01/02】，支援板橋文化店日期為 12/06 與 12/20，請留意出勤時間。" // 點擊後展開的詳細內容
        },
        {
            date: "2026/11/27",
            tag: "生日與活動",
            tagColor: "purple",
            summary: "2027/01/23 新日興尾牙",
            text: "11：30 入場 新莊典華 5F & 6F 新北市新莊區中央路469號"
        },
        {
            date: "2026/04/06",
            tag: "請假規範",
            tagColor: "pink",
            summary: "請假回報表單填寫與通報流程",
            text: "請假請務必提前填寫「組裝三課請假回報表單」並通知佳宏課長或小豪組長。"
        }
    ]
};

//*****// [可修改文字內容] 倒數計時器標題與目標時間設定 //*****//
const CONFIG_COUNTDOWN = {
    title: "2027 新年倒數",                   // 倒數卡片顯示的標題文字
    targetDate: "2027-01-01T00:00:00+08:00"  // 目標時間 (格式: YYYY-MM-DDTHH:mm:ss+08:00)
};

//*****// [可修改文字內容] 特休扣抵紀錄資料 (新增或修改此陣列，表格會自動更新) //*****//
const CONFIG_LEAVE_RECORDS = [
    { date: '04/06 首日', used: 0, remaining: 15 },
    { date: '04/22', used: 0.5, remaining: 14.5 },
    { date: '05/08', used: 0.5, remaining: 14 },
    { date: '05/18', used: 0.5, remaining: 13.5 },
    { date: '06/04', used: 0.5, remaining: 13 },
    { date: '06/12', used: 0.5, remaining: 12.5 },
    { date: '07/15', used: 0.5, remaining: 12 },
    { date: '08/03', used: 1, remaining: 11 },
    { date: '08/19', used: 0.5, remaining: 10.5 },
    { date: '09/09、10、11', used: 3, remaining: 7.5 },
    { date: '10/08', used: 0.5, remaining: 7 },
    { date: '11/06', used: 0.5, remaining: 6.5 },
    { date: '11/27', used: 1, remaining: 5.5 },
    { date: '12/24', used: 1, remaining: 4.5 },
    { date: '04/05 尾日', used: 0, remaining: 4.5 }
];
