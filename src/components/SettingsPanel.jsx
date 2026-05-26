import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import './SettingsPanel.css';

export default function SettingsPanel({ onClose }) {
  const { state, dispatch } = useAppContext();

  const [mode, setMode] = useState(state.mode);
  const [maxSteps, setMaxSteps] = useState(state.maxSteps);

  const [partyAConfig, setPartyAConfig] = useState(state.partyAConfig);
  const [partyBConfig, setPartyBConfig] = useState(state.partyBConfig);

  const handleSave = () => {
    // 验证并限制maxSteps
    const validatedMaxSteps = Math.max(1, Math.min(100, Math.floor(maxSteps) || 10));

    dispatch({ type: 'SET_MODE', payload: mode });
    dispatch({ type: 'SET_MAX_STEPS', payload: validatedMaxSteps });
    dispatch({ type: 'SET_PARTY_CONFIG', payload: { party: 'A', config: partyAConfig } });
    dispatch({ type: 'SET_PARTY_CONFIG', payload: { party: 'B', config: partyBConfig } });
    onClose();
  };

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2 className="settings-title">施工配置</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-content">
          {/* 基础配置 */}
          <section className="settings-section">
            <h3 className="section-title">基础设置</h3>

            <div className="form-group">
              <label>运行模式</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="random">随机数模式</option>
                <option value="llm">LLM推理模式</option>
              </select>
            </div>

            <div className="form-group">
              <label>最大步数</label>
              <input
                type="number"
                min="1"
                max="100"
                value={maxSteps}
                onChange={(e) => setMaxSteps(Number(e.target.value))}
              />
            </div>
          </section>

          {/* LLM配置 */}
          {mode === 'llm' && (
            <>
              <section className="settings-section">
                <h3 className="section-title">甲方配置</h3>

                <div className="form-group">
                  <label>API类型</label>
                  <select
                    value={partyAConfig.apiType}
                    onChange={(e) => setPartyAConfig({ ...partyAConfig, apiType: e.target.value })}
                  >
                    <option value="openai">OpenAI格式</option>
                    <option value="anthropic">Anthropic格式</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Base URL（不要加 /v1）</label>
                  <input
                    type="text"
                    placeholder="https://api.openai.com"
                    value={partyAConfig.baseURL}
                    onChange={(e) => setPartyAConfig({ ...partyAConfig, baseURL: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>API Key</label>
                  <input
                    type="password"
                    placeholder="sk-..."
                    value={partyAConfig.apiKey}
                    onChange={(e) => setPartyAConfig({ ...partyAConfig, apiKey: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>模型名称</label>
                  <input
                    type="text"
                    placeholder="gpt-4"
                    value={partyAConfig.model}
                    onChange={(e) => setPartyAConfig({ ...partyAConfig, model: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Thinking预算（可选）</label>
                  <input
                    type="text"
                    placeholder={
                      partyAConfig.apiType === 'anthropic'
                        ? "留空/数字(1-10000)/模式(low/medium/high)"
                        : "留空/数字(-1到32000)/模式(low/medium/high/xhigh)"
                    }
                    value={partyAConfig.thinkingBudget || ''}
                    onChange={(e) => setPartyAConfig({ ...partyAConfig, thinkingBudget: e.target.value })}
                  />
                  <small className="form-hint">
                    {partyAConfig.apiType === 'anthropic'
                      ? "Anthropic: 数字(1-10000)或模式(low/medium/high)"
                      : "OpenAI: 数字(-1到32000)或模式(low/medium/high/xhigh)"}
                  </small>
                </div>
              </section>

              <section className="settings-section">
                <h3 className="section-title">乙方配置</h3>

                <div className="form-group">
                  <label>API类型</label>
                  <select
                    value={partyBConfig.apiType}
                    onChange={(e) => setPartyBConfig({ ...partyBConfig, apiType: e.target.value })}
                  >
                    <option value="openai">OpenAI格式</option>
                    <option value="anthropic">Anthropic格式</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Base URL（不要加 /v1）</label>
                  <input
                    type="text"
                    placeholder="https://api.openai.com"
                    value={partyBConfig.baseURL}
                    onChange={(e) => setPartyBConfig({ ...partyBConfig, baseURL: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>API Key</label>
                  <input
                    type="password"
                    placeholder="sk-..."
                    value={partyBConfig.apiKey}
                    onChange={(e) => setPartyBConfig({ ...partyBConfig, apiKey: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>模型名称</label>
                  <input
                    type="text"
                    placeholder="gpt-4"
                    value={partyBConfig.model}
                    onChange={(e) => setPartyBConfig({ ...partyBConfig, model: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Thinking预算（可选）</label>
                  <input
                    type="text"
                    placeholder={
                      partyBConfig.apiType === 'anthropic'
                        ? "留空/数字(1-10000)/模式(low/medium/high)"
                        : "留空/数字(-1到32000)/模式(low/medium/high/xhigh)"
                    }
                    value={partyBConfig.thinkingBudget || ''}
                    onChange={(e) => setPartyBConfig({ ...partyBConfig, thinkingBudget: e.target.value })}
                  />
                  <small className="form-hint">
                    {partyBConfig.apiType === 'anthropic'
                      ? "Anthropic: 数字(1-10000)或模式(low/medium/high)"
                      : "OpenAI: 数字(-1到32000)或模式(low/medium/high/xhigh)"}
                  </small>
                </div>
              </section>
            </>
          )}
        </div>

        <div className="settings-footer">
          <button onClick={onClose} className="btn-secondary">取消</button>
          <button onClick={handleSave} className="btn-primary">保存配置</button>
        </div>
      </div>
    </div>
  );
}
