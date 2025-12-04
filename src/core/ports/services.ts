// API service ports
import { Route, ComparisonData, ComplianceBalance, BankingState, Pool } from '../domain/entities';

export interface IRouteService {
  getAllRoutes(): Promise<Route[]>;
  getComparison(): Promise<ComparisonData[]>;
  setBaseline(routeId: string): Promise<Route>;
}

export interface IComplianceService {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
}

export interface IBankingService {
  getRecords(shipId: string, year: number): Promise<any>;
  bankSurplus(shipId: string, year: number, sourceYear: number): Promise<any>;
  applyBanked(shipId: string, year: number, amount: number): Promise<BankingState>;
}

export interface IPoolingService {
  createPool(year: number, shipIds: string[]): Promise<Pool>;
}
