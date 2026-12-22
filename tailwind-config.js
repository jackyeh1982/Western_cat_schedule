tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            //*****// [可修改字型] 自訂字體家族：sans 為一般中英文字體，cyber 為數字與科技感標題字體 //*****//
            fontFamily: {
                sans: ['"Noto Sans TC"', 'Inter', 'sans-serif'],
                cyber: ['Orbitron', 'Rajdhani', 'monospace'],
            },
            colors: {
                cyber: {
                    cyan: '#00f0ff',      // 霓虹青色
                    pink: '#ff007f',      // 霓虹粉紅色
                    purple: '#9d00ff',    // 霓虹紫色
                    dark: '#060913',      // 深色主背景
                    panel: 'rgba(12, 18, 34, 0.85)', // 面板半透明底色
                    card: 'rgba(16, 24, 48, 0.65)'   // 卡片半透明底色
                }
            }
        }
    }
}
