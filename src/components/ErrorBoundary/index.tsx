import { Component, ErrorInfo, ReactNode } from 'react';
import { Button, Empty } from 'react-vant';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '20px', 
          textAlign: 'center',
          minHeight: '50vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <Empty
            description="页面出现错误"
            image="error"
          />
          <div style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
            {this.state.error?.message || '未知错误'}
          </div>
          <Button 
            type="primary" 
            onClick={this.handleRetry}
            style={{ marginTop: '16px' }}
          >
            重新加载
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;