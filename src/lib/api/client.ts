// Mock data imports
import { mockAccounts, mockOpportunities, mockVoiceCalls, mockDashboardStats } from '@/data/mockData';

// Use relative path so Vite proxy (dev) works: app on :8080 -> /api -> backend :8000. Set VITE_API_URL for full URL.
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

// Enable mock mode to work without a backend
const USE_MOCK_DATA = true;

export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
    // Mock mode: Return hardcoded data
    if (USE_MOCK_DATA) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 200));

        // Parse endpoint and return appropriate mock data
        const method = options.method || 'GET';
        
        // Accounts endpoints
        if (endpoint.includes('/accounts/') && endpoint.includes('/timeline')) {
            const accountId = endpoint.split('/accounts/')[1].split('/')[0];
            const account = mockAccounts.find(a => a.id === accountId);
            return account?.activityTimeline || [];
        }
        
        if (endpoint.match(/\/accounts\/[^/]+$/)) {
            const accountId = endpoint.split('/accounts/')[1].split('?')[0];
            const account = mockAccounts.find(a => a.id === accountId);
            if (!account) throw new Error('Account not found');
            return {
                id: account.id,
                name: account.name,
                arr: account.arr,
                monthly_wise_instalment: account.mrr,
                billing_interval: account.billingInterval,
                health_score: account.healthScore,
                risk_score: account.riskScore,
                sentiment_category: account.sentiment,
                relationship_score: account.relationshipScore,
                churn_probability: account.churnProbability,
                sentiment_score: account.sentimentScore,
                utilization_percentage: account.utilization,
                licenses_used: account.licensesUsed,
                licenses_total: account.licensesTotal,
                renewal_date: account.renewalDate,
                renewal_stage: account.renewalStage,
                industry: account.industry,
                company_size: account.company_size,
                csm_name: account.csm,
                partner_name: account.partnerName,
                last_contact_date: account.lastContact,
                contract_start_date: account.contractStart,
                contract_end_date: account.contractEnd,
                status: account.status,
                primary_contact_name: account.contactName,
                primary_contact_email: account.contactEmail,
                primary_contact_phone: account.contactPhone,
                primary_contact_city: account.contactCity,
                primary_contact_state: account.contactState,
            };
        }
        
        if (endpoint.startsWith('/accounts')) {
            const url = new URL(endpoint, 'http://localhost');
            const billingInterval = url.searchParams.get('billing_interval');
            let accounts = mockAccounts;
            
            if (billingInterval === 'monthly') {
                accounts = mockAccounts.filter(a => a.billingInterval === 'monthly');
            } else if (billingInterval === 'annual') {
                accounts = mockAccounts.filter(a => a.billingInterval === 'annual');
            }
            
            return accounts.map(acc => ({
                id: acc.id,
                name: acc.name,
                arr: acc.arr,
                monthly_wise_instalment: acc.mrr,
                billing_interval: acc.billingInterval,
                health_score: acc.healthScore,
                risk_score: acc.riskScore,
                sentiment_category: acc.sentiment,
                relationship_score: acc.relationshipScore,
                churn_probability: acc.churnProbability,
                sentiment_score: acc.sentimentScore,
                utilization_percentage: acc.utilization,
                licenses_used: acc.licensesUsed,
                licenses_total: acc.licensesTotal,
                renewal_date: acc.renewalDate,
                renewal_stage: acc.renewalStage,
                industry: acc.industry,
                company_size: acc.company_size,
                csm_name: acc.csm,
                partner_name: acc.partnerName,
                last_contact_date: acc.lastContact,
                contract_start_date: acc.contractStart,
                contract_end_date: acc.contractEnd,
                status: acc.status,
                primary_contact_name: acc.contactName,
                primary_contact_email: acc.contactEmail,
                primary_contact_phone: acc.contactPhone,
                primary_contact_city: acc.contactCity,
                primary_contact_state: acc.contactState,
            }));
        }
        
        // Opportunities endpoints
        if (endpoint.match(/\/opportunities\/[^/]+$/)) {
            const oppId = endpoint.split('/opportunities/')[1].split('?')[0];
            const opp = mockOpportunities.find(o => o.id === oppId);
            if (!opp) throw new Error('Opportunity not found');
            return {
                ...opp,
                account_id: opp.accountId,
                account_name: opp.accountName,
                created_date: opp.createdDate,
            };
        }
        
        if (endpoint.startsWith('/opportunities')) {
            return mockOpportunities.map(opp => ({
                ...opp,
                account_id: opp.accountId,
                account_name: opp.accountName,
                created_date: opp.createdDate,
            }));
        }
        
        // Voice calls endpoints
        if (endpoint.match(/\/voice\/calls\/[^/]+$/)) {
            const callId = endpoint.split('/voice/calls/')[1];
            const call = mockVoiceCalls.find(c => c.id === callId);
            if (!call) throw new Error('Call not found');
            return {
                id: call.id,
                account_id: call.accountId,
                account_name: call.accountName,
                date: call.date,
                duration: call.duration,
                duration_seconds: call.duration.split(':').reduce((acc, time) => (60 * acc) + +time, 0),
                outcome: call.outcome,
                transcript: call.transcript?.join('\n') || '',
                summary: 'Call summary...',
                sentiment_category: call.sentiment || 'neutral',
                sentiment_score: call.sentiment === 'positive' ? 0.8 : call.sentiment === 'negative' ? -0.6 : 0,
                keywords: ['renewal', 'support', 'pricing'],
            };
        }
        
        if (endpoint.includes('/voice/calls')) {
            const calls = mockVoiceCalls.map(call => ({
                id: call.id,
                account_id: call.accountId,
                account_name: call.accountName,
                date: call.date,
                duration: call.duration,
                duration_seconds: call.duration.split(':').reduce((acc, time) => (60 * acc) + +time, 0),
                outcome: call.outcome,
                sentiment: call.sentiment || 'neutral',
                retry_count: call.retryCount,
            }));
            
            // Return object with calls and total if query params present
            if (endpoint.includes('?')) {
                return { calls, total: calls.length };
            }
            
            return calls;
        }
        
        // Analytics endpoints
        if (endpoint.includes('/analytics/dashboard')) {
            return mockDashboardStats;
        }
        
        // Default: Return empty response for unhandled endpoints
        console.log('Mock API: Unhandled endpoint', endpoint);
        return method === 'DELETE' ? { success: true } : null;
    }

    // Real API mode (when USE_MOCK_DATA is false)
    const url = `${API_BASE_URL}${endpoint}`;

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    try {
        const response = await fetch(url, { ...options, headers });

        if (!response.ok) {
            console.error(`API Error for ${endpoint}: ${response.status} ${response.statusText}`);
            throw new Error(`API Error: ${response.statusText}`);
        }

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    } catch (error) {
        console.error(`Fetch API failed for ${endpoint}:`, error);
        throw error;
    }
};
