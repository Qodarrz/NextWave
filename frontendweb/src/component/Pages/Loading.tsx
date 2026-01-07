import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const Spinner = styled.div`
  border: 8px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top: 8px solid white;
  width: 60px;
  height: 60px;
  animation: ${spin} 1s linear infinite;
  margin-bottom: 20px;
`;

const LoadingText = styled.p`
  font-size: 1.5rem;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const Dots = styled.span`
  &::after {
    content: '.';
    animation: ${keyframes`
      0%, 20% { content: '.'; }
      40% { content: '..'; }
      60%, 100% { content: '...'; }
    `} 1.5s linear infinite;
  }
`;

const LoadingPage: React.FC = () => {
  return (
    <LoadingContainer>
      <Spinner />
      <LoadingText>
        Loading<Dots />
      </LoadingText>
    </LoadingContainer>
  );
};

export default LoadingPage;