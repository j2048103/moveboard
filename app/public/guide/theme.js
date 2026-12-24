// 使用說明、隱私權這些獨立頁面跟著使用者選的配色（src/lib/theme.ts 存的）
try {
  const colors = JSON.parse(localStorage.getItem('theme.colors') || '{}');
  for (const [k, v] of Object.entries(colors))
    if (k.startsWith('--') && /^#[0-9a-f]{6}$/i.test(v)) document.documentElement.style.setProperty(k, v);
} catch {
  // 讀不到就用預設色
}
