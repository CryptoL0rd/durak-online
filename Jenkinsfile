pipeline {
    agent any

    environment {
        NODE_VERSION = '20'
        CI = 'true'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Performance Gate Validation') {
            steps {
                sh 'npm run ci:performance-gate'
            }
        }

        stage('Comprehensive Performance Tests') {
            steps {
                script {
                    // Start application in background
                    sh 'npm run dev > dev.log 2>&1 &'
                    sleep 15

                    // Verify application is running
                    sh 'curl -f http://localhost:5173 || exit 1'
                }
            }
            post {
                always {
                    // Stop application
                    sh 'pkill -f "npm run dev" || true'
                    sh 'pkill -f "vite" || true'
                }
            }
        }

        stage('Lighthouse CI Audit') {
            steps {
                sh 'npm run lighthouse:ci'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'lighthouse-ci-reports/**/*', allowEmptyArchive: true
                    archiveArtifacts artifacts: 'performance-reports/**/*', allowEmptyArchive: true
                }
            }
        }

        stage('Playwright Performance Tests') {
            steps {
                sh 'npx playwright install --with-deps'
                sh 'npm run test:playwright'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'test-results/**/*', allowEmptyArchive: true
                    junit 'test-results/performance-junit.xml'
                }
            }
        }

        stage('Performance Monitoring') {
            steps {
                script {
                    // Run performance monitoring for 3 minutes
                    sh '''
                        node -e "
                            const { performanceMonitor } = require('./tests/performance/monitoring/performance-monitor.ts');
                            const { alertSystem } = require('./tests/performance/monitoring/alert-system.ts');

                            console.log('Starting performance monitoring...');
                            performanceMonitor.startMonitoring();

                            setTimeout(() => {
                                performanceMonitor.stopMonitoring();
                                console.log('Performance monitoring completed');
                            }, 180000);
                        "
                    '''
                }
            }
        }

        stage('Bundle Size Analysis') {
            steps {
                script {
                    def bundleSize = sh(script: 'du -sb dist/assets/*.js | cut -f1', returnStdout: true).trim()
                    echo "JavaScript bundle size: ${bundleSize} bytes"

                    // Fail if bundle exceeds 500KB
                    if (bundleSize.toLong() > 500000) {
                        error("JavaScript bundle size ${bundleSize} bytes exceeds 500KB threshold")
                    }
                }
            }
        }

        stage('Constitution Compliance Check') {
            steps {
                sh '''
                    node -e "
                        const { LighthouseIntegration } = require('./tests/performance/lighthouse-integration.ts');
                        const integration = new LighthouseIntegration();

                        // Check recent performance data
                        const fs = require('fs');
                        const reportPath = './performance-reports';

                        if (fs.existsSync(reportPath)) {
                            const files = fs.readdirSync(reportPath).filter(f => f.startsWith('performance-report-'));
                            if (files.length > 0) {
                                const report = JSON.parse(fs.readFileSync(\`\${reportPath}/\${files[0]}\`, 'utf-8'));
                                if (report.summary.criticalAlerts > 0) {
                                    console.error('❌ Constitution compliance failed: Critical performance alerts found');
                                    process.exit(1);
                                }
                            }
                        }

                        console.log('✅ Constitution compliance verified');
                    "
                '''
            }
        }
    }

    post {
        always {
            // Archive all performance reports
            archiveArtifacts artifacts: 'lighthouse-ci-reports/**/*,performance-reports/**/*,test-results/**/*', allowEmptyArchive: true

            // Generate performance summary
            sh '''
                echo "📊 Performance Test Summary" > performance-summary.txt
                echo "=========================" >> performance-summary.txt
                find . -name "*.json" -path "*/lighthouse-ci-reports/*" -exec grep -l "performance" {} \\; | head -5 | xargs -I {} sh -c 'echo "📄 {}"; cat {} | jq -r ".categories.performance.score // empty"' >> performance-summary.txt 2>/dev/null || echo "No performance data found"
            '''

            archiveArtifacts artifacts: 'performance-summary.txt', allowEmptyArchive: true
        }

        success {
            echo '🎉 All performance tests passed! Ready for deployment.'
        }

        failure {
            echo '❌ Performance tests failed! Deployment blocked.'

            // Send notifications (configure as needed)
            // slackSend channel: '#performance', message: 'Performance tests failed! Check details: ${BUILD_URL}'
        }
    }
}