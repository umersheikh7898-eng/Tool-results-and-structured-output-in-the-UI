'use client';

import React from 'react';

interface QualificationProgressProps {
  status: string;
  percent: number;
}

export default function QualificationProgress({ status, percent }: QualificationProgressProps) {
  return (
    <div className="progress-container">
      <div className="progress-header">
        <div className="progress-title-wrapper">
          <div className="status-indicator-dot animate-pulse-glow" />
          <span className="progress-title">AeroQual Assessment Status</span>
        </div>
        <span className="progress-percentage">{percent}%</span>
      </div>
      
      <div className="progress-bar-bg">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${percent}%` }}
        />
      </div>
      
      <div className="progress-status-text">
        <span className="status-label">Current Phase:</span>{' '}
        <span className="status-value">{status}</span>
      </div>
    </div>
  );
}
