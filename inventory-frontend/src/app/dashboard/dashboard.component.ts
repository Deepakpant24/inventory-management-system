import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { BarChart, PieChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent, TitleComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { DashboardService } from '../shared/services/dashboard.service';
import { CategoryChartData, DashboardSummary, Product, StockTransaction } from '../shared/models/api.models';

echarts.use([BarChart, PieChart, GridComponent, LegendComponent, TooltipComponent, TitleComponent, CanvasRenderer]);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly dashboardService = inject(DashboardService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMessage = '';
  showWelcome = false;
  private welcomeTimer: any;

  summary: DashboardSummary | null = null;
  lowStockProducts: Product[] = [];
  recentTransactions: StockTransaction[] = [];

  stockChartOptions: any = {};
  productChartOptions: any = {};

  ngOnInit(): void {
    // Welcome banner auto-hide in 3 seconds
    if (this.route.snapshot.queryParamMap.get('welcome') === '1') {
      this.showWelcome = true;
      this.router.navigate(['/dashboard'], { replaceUrl: true });
      this.welcomeTimer = setTimeout(() => {
        this.showWelcome = false;
        this.cdr.detectChanges();
      }, 3000);
    }

    this.loadDashboard();
  }

  ngOnDestroy(): void {
    if (this.welcomeTimer) {
      clearTimeout(this.welcomeTimer);
    }
  }

  dismissWelcome(): void {
    this.showWelcome = false;
    if (this.welcomeTimer) {
      clearTimeout(this.welcomeTimer);
    }
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        this.summary = summary;
        this.recentTransactions = summary.recentTransactions || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load dashboard summary.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });

    this.dashboardService.getLowStockProducts().subscribe({
      next: (items) => {
        this.lowStockProducts = items || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.lowStockProducts = [];
      }
    });

    this.dashboardService.getCategoryStockChart().subscribe({
      next: (data) => {
        this.stockChartOptions = this.buildBarChart(data, 'Stock by Category');
        this.cdr.detectChanges();
      }
    });

    this.dashboardService.getCategoryProductChart().subscribe({
      next: (data) => {
        this.productChartOptions = this.buildPieChart(data, 'Products by Category');
        this.cdr.detectChanges();
      }
    });
  }

  private buildBarChart(data: CategoryChartData[], title: string): any {
    return {
      title: { text: title, left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, bottom: 40, top: 50 },
      xAxis: {
        type: 'category',
        data: (data || []).map(d => d.categoryName),
        axisLabel: { interval: 0, rotate: 20 }
      },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: (data || []).map(d => d.value),
          itemStyle: { color: '#0284c7', borderRadius: [6, 6, 0, 0] },
          barWidth: '45%'
        }
      ]
    };
  }

  private buildPieChart(data: CategoryChartData[], title: string): any {
    return {
      title: { text: title, left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [
        {
          type: 'pie',
          radius: ['35%', '60%'],
          data: (data || []).map(d => ({ name: d.categoryName, value: d.value })),
          label: { formatter: '{b}: {c}' }
        }
      ]
    };
  }
}