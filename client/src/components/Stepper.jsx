import React from 'react';

export default function Stepper({ stages, currentIndex, status }) {
  return (
    <div className="stepper">
      {stages.map((stage, i) => {
        const isDone = status === 'Approved' ? true : i < currentIndex;
        const isActive = i === currentIndex && status !== 'Approved';
        return (
          <div className="step" key={i}>
            <div className="step-wrap">
              <div className={`step-circle ${isDone ? 'done' : isActive ? 'active' : 'todo'}`}>
                {isDone ? '✓' : i + 1}
              </div>
              <div className="step-label">{stage.name}</div>
              <div className="step-role">{stage.role}</div>
            </div>
            {i < stages.length - 1 && (
              <div className={`step-line ${isDone ? 'done' : 'todo'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
