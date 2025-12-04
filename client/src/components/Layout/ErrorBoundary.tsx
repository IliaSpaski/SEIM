import React, { Component, ErrorInfo, ReactNode } from 'react';
import styles from '../../styles/ErrorBoundary.module.css';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    public handleReload = () => {
        window.location.reload();
    };

    public render() {
        if (this.state.hasError) {
            return (
                <div className={styles.container}>
                    <div className={styles.glitchWrapper}>
                        <h1 className={styles.title} data-text="SYSTEM FAILURE">SYSTEM FAILURE</h1>
                    </div>
                    <p className={styles.subtitle}>
                        Критическая ошибка системы. Работа остановлена.
                        <br />
                        <span style={{ fontSize: '0.8em', opacity: 0.7 }}>
                            {this.state.error?.toString()}
                        </span>
                    </p>
                    <button className={styles.retryButton} onClick={this.handleReload}>
                        ПЕРАЗАГРУЗКА / RELOAD
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;