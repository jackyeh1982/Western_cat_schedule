        // 全域狀態變數
        let activeYear = 2026;
        let activeMonth = 1;
        let holidayYear = 2026;
        let holidayMonth = 1;
        let lastCountdownSecond = '';

        // 取得台灣標準時間 (GMT+8) Date 物件，確保跨時區裝置日期判斷一致
        function getGMT8Date() {
            const now = new Date();
            const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
            return new Date(utcTime + 28800000);
        }

        // =========================================================================
        // 系統公告控制邏輯 (含日期標籤、點擊展開/收合詳細內容、今日不再顯示儲存)
        // =========================================================================
        function getTodayStr() {
            const gmt8 = getGMT8Date();
            return `${gmt8.getFullYear()}-${String(gmt8.getMonth() + 1).padStart(2, '0')}-${String(gmt8.getDate()).padStart(2, '0')}`;
        }

        // 切換單則公告詳細內容的展開與收合狀態
        function toggleAnnouncementDetail(index) {
            const detailEl = document.getElementById(`annDetail_${index}`);
            const chevronEl = document.getElementById(`annChevron_${index}`);
            const btnEl = document.getElementById(`annBtn_${index}`);
            if (!detailEl || !chevronEl || !btnEl) return;

            const isHidden = detailEl.classList.contains('hidden');
            detailEl.classList.toggle('hidden', !isHidden);
            chevronEl.classList.toggle('rotate-180', isHidden);
            btnEl.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        }

        function openAnnouncementModal(forceOpen = false) {
            try {
                const storageKey = `announcement_muted_${CONFIG_ANNOUNCEMENT.version}`;
                const mutedDate = window.localStorage ? window.localStorage.getItem(storageKey) : null;
                const todayStr = getTodayStr();

                // 若非手動點擊且今日已勾選不再顯示，則不自動彈出
                if (!forceOpen && (!CONFIG_ANNOUNCEMENT.enabled || mutedDate === todayStr)) {
                    return;
                }

                // 填入公告標題、英文小標籤與頂部更新日期標籤
                document.getElementById('announcementBadge').textContent = CONFIG_ANNOUNCEMENT.badge || 'SYSTEM NOTICE';
                document.getElementById('announcementHeaderDate').textContent = CONFIG_ANNOUNCEMENT.updateDate || todayStr;
                document.getElementById('announcementTitle').textContent = CONFIG_ANNOUNCEMENT.title;

                // 標籤樣式對應表
                const tagStyleMap = {
                    cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
                    pink: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
                    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                    emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                };

                // 渲染公告項目
                const contentEl = document.getElementById('announcementContent');
                contentEl.innerHTML = CONFIG_ANNOUNCEMENT.items.map((item, idx) => {
                    const style = tagStyleMap[item.tagColor] || tagStyleMap.cyan;
                    const itemDate = item.date || todayStr;
                    const itemSummary = item.summary || item.tag;
                    //*****// [可修改字型/字體大小] 公告卡片內的標籤 text-xs、日期 font-cyber text-[14px]、摘要 text-sm 與內文 text-sm //*****//
                    return `
                        <div class="rounded-sm bg-slate-900/90 border border-slate-700/80 overflow-hidden transition-colors hover:border-amber-400/50">
                            <button type="button"
                                    id="annBtn_${idx}"
                                    aria-expanded="false"
                                    aria-controls="annDetail_${idx}"
                                    onclick="toggleAnnouncementDetail(${idx})"
                                    class="w-full p-3.5 text-left flex items-center justify-between gap-2.5 cursor-pointer hover:bg-slate-800/50 transition-colors">
                                <div class="flex flex-col gap-1.5 min-w-0">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <span class="inline-block text-xs px-2.5 py-0.5 rounded-md border font-bold ${style}">
                                            ${item.tag}
                                        </span>
                                        <span class="inline-flex items-center gap-1 text-[14px] font-cyber px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                                            <i class="fa-regular fa-calendar text-amber-400 text-[10px]"></i>
                                            ${itemDate}
                                        </span>
                                    </div>
                                    <span class="text-sm font-bold text-white truncate">${itemSummary}</span>
                                </div>
                                <div class="w-7 h-7 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
                                    <i id="annChevron_${idx}" class="fa-solid fa-chevron-down text-xs transition-transform duration-200"></i>
                                </div>
                            </button>
                            <div id="annDetail_${idx}" class="hidden px-3.5 pb-3.5 pt-2.5 border-t border-slate-800/90 bg-slate-950/50">
                                <p class="text-sm text-slate-200 leading-relaxed">${item.text}</p>
                            </div>
                        </div>
                    `;
                }).join('');

                // 同步勾選框狀態
                const checkbox = document.getElementById('muteAnnouncementToday');
                if (checkbox) checkbox.checked = (mutedDate === todayStr);

                // 移除未讀紅點
                const dot = document.getElementById('announcementUnreadDot');
                if (dot) dot.classList.add('hidden');

                // 顯示動畫
                const modal = document.getElementById('announcementModal');
                const container = document.getElementById('announcementContainer');
                modal.classList.remove('hidden');
                requestAnimationFrame(() => {
                    modal.classList.remove('opacity-0');
                    container.classList.remove('scale-95');
                    container.classList.add('scale-100');
                });
            } catch (err) {
                console.error('開啟系統公告失敗:', err);
            }
        }

        function closeAnnouncementModal() {
            try {
                const checkbox = document.getElementById('muteAnnouncementToday');
                const storageKey = `announcement_muted_${CONFIG_ANNOUNCEMENT.version}`;
                if (window.localStorage) {
                    if (checkbox && checkbox.checked) {
                        window.localStorage.setItem(storageKey, getTodayStr());
                    } else {
                        window.localStorage.removeItem(storageKey);
                    }
                }
            } catch (err) {
                console.warn('儲存公告偏好失敗:', err);
            }

            const modal = document.getElementById('announcementModal');
            const container = document.getElementById('announcementContainer');
            modal.classList.add('opacity-0');
            container.classList.remove('scale-100');
            container.classList.add('scale-95');
            setTimeout(() => modal.classList.add('hidden'), 200);
        }

        // =========================================================================
        // 更新 GMT+8 時鐘與倒數計時器畫面 (含秒數跳動微脈衝動畫)
        // =========================================================================
        function updateClocks() {
            const gmt8Time = getGMT8Date();

            const hrs = String(gmt8Time.getHours()).padStart(2, '0');
            const mins = String(gmt8Time.getMinutes()).padStart(2, '0');
            const secs = String(gmt8Time.getSeconds()).padStart(2, '0');
            document.getElementById('gmt8Clock').textContent = `${hrs}:${mins}:${secs}`;

            const year = gmt8Time.getFullYear();
            const month = String(gmt8Time.getMonth() + 1).padStart(2, '0');
            const date = String(gmt8Time.getDate()).padStart(2, '0');
            //*****// [可修改文字內容] 時鐘下方星期顯示名稱 //*****//
            const daysOfWeek = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
            document.getElementById('gmt8Date').textContent = `${year}-${month}-${date} (${daysOfWeek[gmt8Time.getDay()]})`;

            document.getElementById('countdownTitle').textContent = CONFIG_COUNTDOWN.title;
            const target = new Date(CONFIG_COUNTDOWN.targetDate).getTime();
            const diff = target - gmt8Time.getTime();

            if (diff > 0) {
                const secStr = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
                document.getElementById('cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
                document.getElementById('cdHours').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
                document.getElementById('cdMinutes').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
                const secEl = document.getElementById('cdSeconds');
                secEl.textContent = secStr;

                if (lastCountdownSecond && lastCountdownSecond !== secStr) {
                    secEl.classList.remove('tick-pop');
                    void secEl.offsetWidth;
                    secEl.classList.add('tick-pop');
                }
                lastCountdownSecond = secStr;
            } else {
                ['cdDays', 'cdHours', 'cdMinutes', 'cdSeconds'].forEach(id => {
                    document.getElementById(id).textContent = '00';
                });
            }
        }

        // 分頁切換控制 (含進場動畫與無障礙 ARIA 狀態更新)
        function switchTab(index) {
            for (let i = 1; i <= 3; i++) {
                const btn = document.getElementById(`tabBtn${i}`);
                const content = document.getElementById(`tabContent${i}`);
                const isSelected = (i === index);
                
                if (content) {
                    content.classList.toggle('hidden', !isSelected);
                    if (isSelected) {
                        content.classList.remove('tab-panel-animate');
                        void content.offsetWidth;
                        content.classList.add('tab-panel-animate');
                    }
                }
                if (btn) {
                    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                    btn.classList.toggle('active', isSelected);
                    btn.classList.toggle('text-slate-400', !isSelected);
                }
            }
        }

        // 班表月份切換
        function changeMonth(delta) {
            activeMonth += delta;
            if (activeMonth > 12) { activeMonth = 1; activeYear++; }
            else if (activeMonth < 1) { activeMonth = 12; activeYear--; }
            renderCalendar();
        }

        // 班表回到今天所在月份
        function resetToToday() {
            const today = getGMT8Date();
            activeYear = today.getFullYear();
            activeMonth = today.getMonth() + 1;
            renderCalendar();
        }

        // 渲染班表月曆格子與標籤 (含依序進場動畫)
        function renderCalendar() {
            document.getElementById('currentYearDisplay').textContent = activeYear;
            document.getElementById('currentMonthDisplay').textContent = activeMonth;

            const grid = document.getElementById('calendarDaysGrid');
            const today = getGMT8Date();
            const isCurrentYM = (today.getFullYear() === activeYear && today.getMonth() + 1 === activeMonth);
            const realTodayDate = today.getDate();

            const eventMap = {};
            CONFIG_EVENTS.forEach(ev => {
                if (!eventMap[ev.date]) eventMap[ev.date] = [];
                eventMap[ev.date].push(ev);
            });

            const firstDayOfWeek = new Date(activeYear, activeMonth - 1, 1).getDay();
            const totalDaysInMonth = new Date(activeYear, activeMonth, 0).getDate();

            let html = '';
            for (let i = 0; i < firstDayOfWeek; i++) {
                html += `<div class="p-1 opacity-15 text-slate-600 min-h-[96px] sm:min-h-[135px]" aria-hidden="true"></div>`;
            }

            for (let d = 1; d <= totalDaysInMonth; d++) {
                const dayOfWeek = new Date(activeYear, activeMonth - 1, d).getDay();
                const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
                const dateStr = `${activeYear}-${String(activeMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const isToday = (isCurrentYM && d === realTodayDate);
                const eventsList = eventMap[dateStr] || [];
                const hasEvents = eventsList.length > 0;
                const delayMs = Math.min((d - 1) * 14, 380);

                let cellClasses = "calendar-cell-enter p-1 sm:p-2 rounded-xl flex flex-col justify-start items-stretch min-h-[96px] sm:min-h-[135px] transition-all relative overflow-hidden ";
                if (isToday) {
                    cellClasses += "bg-slate-950 text-white ring-2 ring-cyan-400 z-10 today-pulse-cyan ";
                } else if (hasEvents) {
                    cellClasses += "ui-card ui-card-interactive cursor-pointer ";
                } else if (isWeekend) {
                    cellClasses += "weekend-cell ";
                } else {
                    cellClasses += "text-slate-200 bg-slate-900/35 ";
                }

                // 支援點擊與鍵盤 Enter 觸發
                const clickAttr = hasEvents 
                    ? `onclick="openModal('${dateStr}')" onkeydown="if(event.key==='Enter')openModal('${dateStr}')" role="button" tabindex="0" aria-label="${dateStr} 檢視 ${eventsList.length} 項行程"` 
                    : '';

                //*****// [可修改字體大小] 班表格子內行程標籤字體大小 text-sm sm:text-base //*****//
                let badgesHtml = '';
                if (hasEvents) {
                    badgesHtml = `<div class="mt-1 space-y-1 w-full relative z-10">`;
                    eventsList.forEach(ev => {
                        badgesHtml += `
                            <div class="w-full text-sm sm:text-base font-light py-1 sm:py-1.5 px-1 rounded-md border event-${ev.color} event-badge-text shadow-sm">
                                ${ev.title}
                            </div>`;
                    });
                    badgesHtml += `</div>`;
                }

                //*****// [可修改字型/字體大小/文字內容] 班表格子日期數字 font-cyber text-sm sm:text-xl 與今日徽章「今」text-[10px] sm:text-xs //*****//
                const dayHeader = isToday
                    ? `<div class="flex justify-between items-center w-full relative z-10"><span class="text-sm sm:text-xl font-cyber font-semibold text-cyan-400">${d}</span><span class="text-[10px] sm:text-xs bg-cyan-400 text-slate-950 font-normal px-1.5 py-0.5 rounded">今</span></div>`
                    : `<span class="text-sm sm:text-xl font-cyber font-normal text-left relative z-10">${d}</span>`;

                html += `<div class="${cellClasses}" style="animation-delay:${delayMs}ms" ${clickAttr}>${dayHeader}${badgesHtml}</div>`;
            }
            grid.innerHTML = html;
        }

        // 假日月份切換
        function changeHolidayMonth(delta) {
            holidayMonth += delta;
            if (holidayMonth > 12) { holidayMonth = 1; holidayYear++; }
            else if (holidayMonth < 1) { holidayMonth = 12; holidayYear--; }
            renderHolidayCalendar();
        }

        // 假日回到今天所在月份
        function resetHolidayToToday() {
            const today = getGMT8Date();
            holidayYear = today.getFullYear();
            holidayMonth = today.getMonth() + 1;
            renderHolidayCalendar();
        }

        // 渲染國定假日月曆格子 (含依序進場動畫)
        function renderHolidayCalendar() {
            document.getElementById('holidayYearDisplay').textContent = holidayYear;
            document.getElementById('holidayMonthDisplay').textContent = holidayMonth;

            const grid = document.getElementById('holidayCalendarGrid');
            const today = getGMT8Date();
            const isCurrentYM = (today.getFullYear() === holidayYear && today.getMonth() + 1 === holidayMonth);
            const realTodayDate = today.getDate();

            const firstDayOfWeek = new Date(holidayYear, holidayMonth - 1, 1).getDay();
            const totalDaysInMonth = new Date(holidayYear, holidayMonth, 0).getDate();

            let html = '';
            for (let i = 0; i < firstDayOfWeek; i++) {
                html += `<div class="p-1 opacity-15 text-slate-600 min-h-[96px] sm:min-h-[135px]" aria-hidden="true"></div>`;
            }

            for (let d = 1; d <= totalDaysInMonth; d++) {
                const dayOfWeek = new Date(holidayYear, holidayMonth - 1, d).getDay();
                const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
                const dateStr = `${holidayYear}-${String(holidayMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const isToday = (isCurrentYM && d === realTodayDate);
                const holidayInfo = getHolidayInfo(dateStr);
                const delayMs = Math.min((d - 1) * 14, 380);

                let cellClasses = "calendar-cell-enter p-1 sm:p-2 rounded-xl flex flex-col justify-start items-stretch min-h-[96px] sm:min-h-[135px] transition-all relative overflow-hidden ";
                if (isToday) {
                    cellClasses += "bg-slate-950 text-white ring-2 ring-pink-400 z-10 today-pulse-pink ";
                } else if (holidayInfo) {
                    cellClasses += "ui-card ui-card-interactive border-pink-500/50 bg-pink-500/10 cursor-pointer ";
                } else if (isWeekend) {
                    cellClasses += "weekend-cell ";
                } else {
                    cellClasses += "text-slate-200 bg-slate-900/35 ";
                }

                const clickAttr = holidayInfo 
                    ? `onclick="openHolidayModal('${dateStr}')" onkeydown="if(event.key==='Enter')openHolidayModal('${dateStr}')" role="button" tabindex="0" aria-label="${dateStr} ${holidayInfo.title}"` 
                    : '';

                //*****// [可修改字體大小] 假日格子內假日標籤字體大小 text-sm sm:text-base //*****//
                const badgeHtml = holidayInfo
                    ? `<div class="mt-1 w-full text-sm sm:text-base font-light py-1 sm:py-1.5 px-1 rounded-md event-pink event-badge-text shadow-sm relative z-10">${holidayInfo.title}</div>`
                    : '';

                //*****// [可修改字型/字體大小/文字內容] 假日格子日期數字 font-cyber text-sm sm:text-xl 與今日徽章「今」text-[10px] sm:text-xs //*****//
                const dayHeader = isToday
                    ? `<div class="flex justify-between items-center w-full relative z-10"><span class="text-sm sm:text-xl font-cyber font-semibold text-pink-400">${d}</span><span class="text-[10px] sm:text-xs bg-pink-400 text-slate-950 font-normal px-1.5 py-0.5 rounded">今</span></div>`
                    : `<span class="text-sm sm:text-xl font-cyber font-normal text-left relative z-10">${d}</span>`;

                html += `<div class="${cellClasses}" style="animation-delay:${delayMs}ms" ${clickAttr}>${dayHeader}${badgeHtml}</div>`;
            }
            grid.innerHTML = html;
        }

        // 渲染特休明細表格列
        function renderLeaveTable() {
            const tbody = document.getElementById('leaveRecordsBody');
            if (!tbody) return;
            //*****// [可修改字型/字體大小/文字內容] 特休明細表格列文字 (特休 X 天 / 餘 X 天) 與 font-cyber //*****//
            tbody.innerHTML = CONFIG_LEAVE_RECORDS.map(row => `
                <tr class="hover:bg-cyan-500/5 transition-colors">
                    <td class="py-3 px-2 text-slate-200">${row.date}</td>
                    <td class="py-3 px-2">特休 <span class="text-emerald-400 font-cyber font-bold">${row.used}</span> 天</td>
                    <td class="py-3 px-2">餘 <span class="text-cyan-400 font-cyber font-bold">${row.remaining}</span> 天</td>
                </tr>
            `).join('');
        }

        // 開啟班表行程詳情彈窗
        function openModal(dateStr) {
            const events = CONFIG_EVENTS.filter(e => e.date === dateStr);
            if (!events.length) return;

            document.getElementById('modalDate').textContent = dateStr;
            //*****// [可修改文字內容] 彈窗內的行程分類標籤中文名稱 //*****//
            const colorMap = { red: '例假', green: '休假', yellow: '節日', white: '支援', purple: '活動', pink: '國定假日' };

            //*****// [可修改字體大小] 行程詳情彈窗內的分類標籤 text-xs sm:text-sm、標題 text-lg sm:text-xl、說明 text-sm sm:text-base //*****//
            document.getElementById('modalEventList').innerHTML = events.map(ev => `
                <div class="p-4 sm:p-5 rounded-2xl ui-card border border-slate-600/80 bg-slate-900/95 text-left space-y-2 shadow-xl">
                    <span class="inline-block text-xs sm:text-sm px-3 py-0.5 rounded-lg font-bold event-${ev.color}">${colorMap[ev.color] || '行程'}</span>
                    <h4 class="text-lg sm:text-xl font-bold text-white">${ev.title}</h4>
                    <p class="text-sm sm:text-base text-slate-300 leading-relaxed">${ev.desc}</p>
                </div>
            `).join('');

            showModal();
        }

        // 開啟國定假日詳情彈窗
        function openHolidayModal(dateStr) {
            const info = getHolidayInfo(dateStr);
            if (!info) return;

            document.getElementById('modalDate').textContent = dateStr;
            //*****// [可修改字體大小] 假日詳情彈窗內的分類標籤 text-xs sm:text-sm、標題 text-lg sm:text-xl、說明 text-sm sm:text-base //*****//
            document.getElementById('modalEventList').innerHTML = `
                <div class="p-4 sm:p-5 rounded-2xl ui-card border border-pink-500/70 bg-pink-950/60 text-left space-y-2 shadow-xl">
                    <span class="inline-block text-xs sm:text-sm px-3 py-0.5 rounded-lg font-bold event-pink">${info.type || '國定假日'}</span>
                    <h4 class="text-lg sm:text-xl font-bold text-white">${info.title}</h4>
                    <p class="text-sm sm:text-base text-slate-200 leading-relaxed">${info.desc}</p>
                </div>
            `;

            showModal();
        }

        // 顯示行程詳情彈窗動畫
        function showModal() {
            const modal = document.getElementById('eventModal');
            const container = document.getElementById('modalContainer');
            modal.classList.remove('hidden');
            requestAnimationFrame(() => {
                modal.classList.remove('opacity-0');
                container.classList.remove('scale-95');
                container.classList.add('scale-100');
            });
        }

        // 平滑捲動切換「首頁容器」與「內容容器」
        function scrollToContentContainer() {
            const el = document.getElementById('contentContainer');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        // 關閉行程詳情彈窗動畫
        function closeModal() {
            const modal = document.getElementById('eventModal');
            const container = document.getElementById('modalContainer');
            modal.classList.add('opacity-0');
            container.classList.remove('scale-100');
            container.classList.add('scale-95');
            setTimeout(() => modal.classList.add('hidden'), 200);
        }

        // 綁定手機觸控左右滑動手勢切換月份
        function attachSwipeGesture(elementId, onPrev, onNext) {
            const el = document.getElementById(elementId);
            if (!el) return;
            let startX = 0;
            let startY = 0;

            el.addEventListener('touchstart', e => {
                startX = e.changedTouches[0].screenX;
                startY = e.changedTouches[0].screenY;
            }, { passive: true });

            el.addEventListener('touchend', e => {
                const diffX = e.changedTouches[0].screenX - startX;
                const diffY = e.changedTouches[0].screenY - startY;
                if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
                    if (diffX > 0) onPrev();
                    else onNext();
                }
            }, { passive: true });
        }

        // 點擊彈窗外部灰色背景關閉彈窗
        document.getElementById('eventModal').addEventListener('click', e => {
            if (e.target.id === 'eventModal') closeModal();
        });
        document.getElementById('announcementModal').addEventListener('click', e => {
            if (e.target.id === 'announcementModal') closeAnnouncementModal();
        });

        // 按下鍵盤 ESC 鍵關閉彈窗
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                closeModal();
                closeAnnouncementModal();
            }
        });

        // 網頁載入完成後初始化所有功能
        window.addEventListener('load', () => {
            updateClocks();
            setInterval(updateClocks, 1000);

            const now = getGMT8Date();
            activeYear = now.getFullYear();
            activeMonth = now.getMonth() + 1;
            holidayYear = now.getFullYear();
            holidayMonth = now.getMonth() + 1;

            renderCalendar();
            renderHolidayCalendar();
            renderLeaveTable();

            // 啟用手機端左右滑動切換月份
            attachSwipeGesture('scheduleSwipeArea', () => changeMonth(-1), () => changeMonth(1));
            attachSwipeGesture('holidaySwipeArea', () => changeHolidayMonth(-1), () => changeHolidayMonth(1));

            // 延遲 350ms 自動彈出系統公告 (讓主畫面先穩定渲染)
            setTimeout(() => {
                openAnnouncementModal(false);
            }, 350);
        });

        // 僅清除 Cache Storage 與 Service Worker，保留 localStorage 以支援「今日不再顯示公告」
        function clearServiceWorkerCaches() {
            try {
                if ('caches' in window) {
                    caches.keys().then(cacheNames => {
                        cacheNames.forEach(cacheName => caches.delete(cacheName));
                    }).catch(() => {});
                }
            } catch (e) {}

            try {
                if ('serviceWorker' in navigator) {
                    navigator.serviceWorker.getRegistrations().then(registrations => {
                        registrations.forEach(registration => registration.unregister());
                    }).catch(() => {});
                }
            } catch (e) {}
        }

        window.addEventListener('pagehide', clearServiceWorkerCaches);
