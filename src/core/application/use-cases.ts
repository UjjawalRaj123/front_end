// Use case implementations
import { IRouteService, IComplianceService, IBankingService, IPoolingService } from '../ports/services';
import { Route, ComparisonData } from '../domain/entities';

export class FetchRoutesUseCase {
  constructor(private routeService: IRouteService) {}

  async execute(): Promise<Route[]> {
    return this.routeService.getAllRoutes();
  }
}

export class FetchComparisonUseCase {
  constructor(private routeService: IRouteService) {}

  async execute(): Promise<ComparisonData[]> {
    return this.routeService.getComparison();
  }
}

export class SetBaselineUseCase {
  constructor(private routeService: IRouteService) {}

  async execute(routeId: string): Promise<Route> {
    return this.routeService.setBaseline(routeId);
  }
}
