// 历史记录管理

const STORAGE_KEY = 'road_builder_history';

export function saveHistory(sessionData) {
  try {
    const history = getHistory();

    const record = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      mode: sessionData.mode,
      projectType: sessionData.projectType,
      maxSteps: sessionData.maxSteps,
      messages: sessionData.messages,
      partyAPath: sessionData.partyAPath,
      partyBPath: sessionData.partyBPath,
      result: sessionData.result,
      partyAConfig: sessionData.mode === 'llm' ? {
        model: sessionData.partyAConfig.model,
        apiType: sessionData.partyAConfig.apiType
      } : null,
      partyBConfig: sessionData.mode === 'llm' ? {
        model: sessionData.partyBConfig.model,
        apiType: sessionData.partyBConfig.apiType
      } : null
    };

    history.unshift(record); // 最新的在前面

    // 限制最多保存50条记录
    if (history.length > 50) {
      history.splice(50);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    return record.id;
  } catch (error) {
    console.error('保存历史记录失败:', error);
    return null;
  }
}

export function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('读取历史记录失败:', error);
    return [];
  }
}

export function getHistoryById(id) {
  const history = getHistory();
  return history.find(record => record.id === id);
}

export function deleteHistory(id) {
  try {
    const history = getHistory();
    const filtered = history.filter(record => record.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('删除历史记录失败:', error);
    return false;
  }
}

export function clearAllHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('清空历史记录失败:', error);
    return false;
  }
}

export function exportHistoryAsJSON(id) {
  const record = getHistoryById(id);
  if (!record) return null;

  const json = JSON.stringify(record, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `road-builder-${record.id}.json`;
  a.click();

  URL.revokeObjectURL(url);
  return true;
}

export function exportAllHistoryAsJSON() {
  const history = getHistory();
  if (history.length === 0) return false;

  const json = JSON.stringify(history, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `road-builder-history-${Date.now()}.json`;
  a.click();

  URL.revokeObjectURL(url);
  return true;
}
