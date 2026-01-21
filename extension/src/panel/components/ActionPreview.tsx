import React, { useState } from 'react';
import { browserAPI } from '../../adapters';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addMessage, setError, setPendingAction } from '../../store/chatSlice';
import { ActionPlan, ActionResult, ChromeMessageResponse } from '../../shared/types';

interface ActionPreviewProps {
  actionPlan: ActionPlan;
}

const ActionPreview: React.FC<ActionPreviewProps> = ({ actionPlan }) => {
  const dispatch = useAppDispatch();
  const [isExecuting, setIsExecuting] = useState(false);
  const browserActionsEnabled = useAppSelector(
    (state) => state.features.flags.browserActionsEnabled
  );

  if (!browserActionsEnabled) {
    return null;
  }

  const handleApprove = async () => {
    setIsExecuting(true);

    try {
      for (const action of actionPlan.actions) {
        const response = await browserAPI.runtime.sendMessage<ChromeMessageResponse<ActionResult>>({
          type: 'EXECUTE_ACTION',
          payload: action,
        });

        if (!response.success) {
          dispatch(setError(`Action failed: ${response.error}`));
          dispatch(
            addMessage({
              id: crypto.randomUUID(),
              role: 'assistant',
              content: `Failed to execute action "${action.description}": ${response.error}`,
              timestamp: Date.now(),
            })
          );
          return;
        }
      }

      dispatch(
        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Successfully executed ${actionPlan.actions.length} action(s).`,
          timestamp: Date.now(),
        })
      );
    } catch (err) {
      dispatch(setError('Failed to execute actions'));
    } finally {
      setIsExecuting(false);
      dispatch(setPendingAction(null));
    }
  };

  const handleDeny = () => {
    dispatch(setPendingAction(null));
    dispatch(
      addMessage({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Action cancelled by user.',
        timestamp: Date.now(),
      })
    );
  };

  return (
    <div className="action-preview">
      <div className="action-preview-header">
        <svg
          className="action-preview-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span className="action-preview-title">
          Confirm {actionPlan.actions.length} Action(s)
        </span>
      </div>

      <p style={{ fontSize: '13px', marginBottom: '8px', color: '#78350f' }}>
        {actionPlan.reasoning}
      </p>

      <ul className="action-list">
        {actionPlan.actions.map((action, index) => (
          <li key={action.id || index} className="action-item">
            <span className="action-type">{action.type}</span>
            <span className="action-description">{action.description}</span>
          </li>
        ))}
      </ul>

      {actionPlan.risks.length > 0 && (
        <p style={{ fontSize: '12px', color: '#92400e', marginBottom: '8px' }}>
          Risks: {actionPlan.risks.join(', ')}
        </p>
      )}

      <div className="action-buttons">
        <button
          className="action-button action-button-approve"
          onClick={handleApprove}
          disabled={isExecuting}
        >
          {isExecuting ? 'Executing...' : 'Approve'}
        </button>
        <button
          className="action-button action-button-deny"
          onClick={handleDeny}
          disabled={isExecuting}
        >
          Deny
        </button>
      </div>
    </div>
  );
};

export default ActionPreview;
