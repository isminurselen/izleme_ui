/* İzleme Sözleşmeleri + Portföy Gazete Alarmları + Portföy
   GET    /api/v1/monitoring/contracts
   POST   /api/v1/monitoring/contracts
   GET    /api/v1/monitoring/contracts/{contract_id}
   PATCH  /api/v1/monitoring/contracts/{contract_id}
   POST   /api/v1/monitoring/contracts/{contract_id}/approve
   GET    /api/v1/monitoring/contracts/{contract_id}/subscription
   GET    /api/v1/monitoring/gazette-alerts
   PATCH  /api/v1/monitoring/gazette-alerts/{alert_id}
   GET    /api/v1/monitoring/portfolio
   GET    /api/v1/monitoring/portfolio/firms
*/

import { get, post, patch } from './client.ts'
import type {
  MonitoringContractOut,
  MonitoringContractIn,
  MonitoringContractPatchIn,
  MonitoringContractFilter,
  MonitoringSubscriptionOut,
  PortfolioGazetteAlertOut,
  PortfolioGazetteAlertPatchIn,
  PortfolioGazetteAlertFilter,
  PortfolioItemOut,
  PortfolioFirmOut,
  PortfolioFilter,
  Paged,
} from './types'

export const monitoringApi = {
  /* --- Sözleşmeler --- */

  /** İzleme sözleşmesi listesi */
  listContracts(filters: MonitoringContractFilter = {}): Promise<Paged<MonitoringContractOut>> {
    return get('/monitoring/contracts', filters as Record<string, unknown>)
  },

  /** Yeni izleme sözleşmesi oluştur */
  createContract(payload: MonitoringContractIn): Promise<MonitoringContractOut> {
    return post('/monitoring/contracts', payload)
  },

  /** Tek sözleşme */
  getContract(contractId: string): Promise<MonitoringContractOut> {
    return get(`/monitoring/contracts/${contractId}`)
  },

  /** Sözleşme güncelle (partial) */
  updateContract(contractId: string, payload: MonitoringContractPatchIn): Promise<MonitoringContractOut> {
    return patch(`/monitoring/contracts/${contractId}`, payload)
  },

  /** Sözleşmeyi onayla */
  approveContract(contractId: string): Promise<MonitoringContractOut> {
    return post(`/monitoring/contracts/${contractId}/approve`)
  },

  /** Sözleşmenin abonelik bilgisi */
  getSubscription(contractId: string): Promise<MonitoringSubscriptionOut> {
    return get(`/monitoring/contracts/${contractId}/subscription`)
  },

  /* --- Gazete Alarmları --- */

  /** Portföy gazete alarmları listesi */
  listGazetteAlerts(
    filters: PortfolioGazetteAlertFilter = {},
  ): Promise<Paged<PortfolioGazetteAlertOut>> {
    return get('/monitoring/gazette-alerts', filters as Record<string, unknown>)
  },

  /** Gazete alarmı güncelle (status, escalation_level) */
  updateGazetteAlert(
    alertId: string,
    payload: PortfolioGazetteAlertPatchIn,
  ): Promise<PortfolioGazetteAlertOut> {
    return patch(`/monitoring/gazette-alerts/${alertId}`, payload)
  },

  /* --- Portföy --- */

  /** İzlenen markalar listesi */
  listPortfolio(filters: PortfolioFilter = {}): Promise<Paged<PortfolioItemOut>> {
    return get('/monitoring/portfolio', filters as Record<string, unknown>)
  },

  /** Portföyde bulunan firma listesi (dropdown için) */
  listPortfolioFirms(): Promise<PortfolioFirmOut[]> {
    return get('/monitoring/portfolio/firms')
  },
}
