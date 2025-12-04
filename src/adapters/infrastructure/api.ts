import axios, { AxiosInstance } from 'axios';
import { IRouteService, IComplianceService, IBankingService, IPoolingService } from '../../core/ports/services';
import { Route, ComparisonData, ComplianceBalance, BankingState, Pool } from '../../core/domain/entities';

const API_BASE_URL = (import.meta.env as any).VITE_API_URL || 'http://localhost:3001';

export class ApiRouteService implements IRouteService {
  private client: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
  });

  async getAllRoutes(): Promise<Route[]> {
    const response = await this.client.get('/routes');
    return response.data;
  }

  async getComparison(): Promise<ComparisonData[]> {
    const response = await this.client.get('/routes/comparison');
    return response.data;
  }

  async setBaseline(routeId: string): Promise<Route> {
    const response = await this.client.post(`/routes/${routeId}/baseline`);
    return response.data;
  }
}

export class ApiComplianceService implements IComplianceService {
  private client: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
  });

  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get('/compliance/cb', {
      params: { shipId, year },
    });
    return response.data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get('/compliance/adjusted-cb', {
      params: { shipId, year },
    });
    return response.data;
  }
}

export class ApiBankingService implements IBankingService {
  private client: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
  });

  async getRecords(shipId: string, year: number): Promise<any> {
    const response = await this.client.get('/banking/records', {
      params: { shipId, year },
    });
    return response.data;
  }

  async bankSurplus(shipId: string, year: number, sourceYear: number): Promise<any> {
    const response = await this.client.post('/banking/bank', {
      shipId,
      year,
      sourceYear,
    });
    return response.data;
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<BankingState> {
    const response = await this.client.post('/banking/apply', {
      shipId,
      year,
      amount,
    });
    return response.data;
  }
}

export class ApiPoolingService implements IPoolingService {
  private client: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
  });

  async createPool(year: number, shipIds: string[]): Promise<Pool> {
    const response = await this.client.post('/pools', {
      year,
      shipIds,
    });
    return response.data;
  }
}
