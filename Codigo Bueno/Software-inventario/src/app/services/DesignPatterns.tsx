// ==================== TYPES ====================
export interface ProductModel {
  id?: string;
  name: string;
  price: number;
  stock: number;
  min_stock?: number;
  has_iva?: boolean;
}

// ==================== SINGLETON ====================
export class AuthManager {
  private static instance: AuthManager;

  static getInstance() {
    if (!this.instance) this.instance = new AuthManager();
    return this.instance;
  }

  setAuth(token: string, user: any) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  }

  getToken() {
    return localStorage.getItem("token");
  }

  getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  logout() {
    localStorage.clear();
  }

  isAuthenticated() {
    return !!this.getToken();
  }
}

// ==================== OBSERVER ====================
export interface Observer {
  update(data: { type: string; stock?: number; productName?: string }): void;
}

export class InventorySubject {
  private observers: Observer[] = [];

  attach(observer: Observer) {
    this.observers.push(observer);
  }

  notify(data: any) {
    this.observers.forEach((obs) => obs.update(data));
  }
}

export class LowStockObserver implements Observer {
  constructor(private threshold: number = 10) {}

  update(data: any) {
    if (data.type === "stock_update" && data.stock < this.threshold) {
      console.warn(`⚠️ Stock bajo: ${data.productName}`);
    }
  }
}

// ==================== STRATEGY ====================
export interface ValuationStrategy {
  calculate(products: ProductModel[]): number;
}

export class FIFOValuationStrategy implements ValuationStrategy {
  calculate(products: ProductModel[]): number {
    return products.reduce(
      (t, p) => t + (p.stock || 0) * (p.price || 0),
      0
    );
  }
}

export class LIFOValuationStrategy implements ValuationStrategy {
  calculate(products: ProductModel[]): number {
    return products.reduce(
      (t, p) => t + (p.stock || 0) * (p.price || 0) * 1.05,
      0
    );
  }
}

export class WeightedAverageStrategy implements ValuationStrategy {
  calculate(products: ProductModel[]): number {
    const totalStock = products.reduce((s, p) => s + (p.stock || 0), 0);
    const totalValue = products.reduce(
      (s, p) => s + (p.stock || 0) * (p.price || 0),
      0
    );

    return totalStock > 0 ? totalValue / totalStock : 0;
  }
}

export class InventoryValuationContext {
  constructor(private strategy: ValuationStrategy) {}

  executeValuation(products: ProductModel[]) {
    return this.strategy.calculate(products);
  }
}

// ==================== FACTORY ====================
export interface Product {
  type: string;
  getDetails(): string;
}

export class PhysicalProduct implements Product {
  type = "physical";
  constructor(
    public name: string,
    public sku: string,
    public weight?: number
  ) {}

  getDetails() {
    return `${this.name} (${this.sku}) - ${this.weight || 0}kg`;
  }
}

export class DigitalProduct implements Product {
  type = "digital";
  constructor(
    public name: string,
    public sku: string,
    public url?: string
  ) {}

  getDetails() {
    return `${this.name} (${this.sku}) - ${this.url}`;
  }
}

export class ServiceProduct implements Product {
  type = "service";
  constructor(
    public name: string,
    public sku: string,
    public duration?: number
  ) {}

  getDetails() {
    return `${this.name} (${this.sku}) - ${this.duration}h`;
  }
}

export class ProductFactory {
  static createProduct(data: {
    type: string;
    name: string;
    sku: string;
    weight?: number;
    url?: string;
    duration?: number;
  }): Product {
    switch (data.type) {
      case "physical":
        return new PhysicalProduct(data.name, data.sku, data.weight);
      case "digital":
        return new DigitalProduct(data.name, data.sku, data.url);
      case "service":
        return new ServiceProduct(data.name, data.sku, data.duration);
      default:
        return new PhysicalProduct(data.name, data.sku);
    }
  }
}

// ==================== DECORATOR ====================
export interface ProductComponent {
  getPrice(): number;
  getDescription(): string;
}

export class BaseProduct implements ProductComponent {
  constructor(public name: string, public basePrice: number) {}

  getPrice() {
    return this.basePrice;
  }

  getDescription() {
    return this.name;
  }
}

export abstract class ProductDecorator implements ProductComponent {
  constructor(protected product: ProductComponent) {}

  abstract getPrice(): number;
  abstract getDescription(): string;
}

export class DiscountDecorator extends ProductDecorator {
  constructor(product: ProductComponent, private discount: number) {
    super(product);
  }

  getPrice() {
    return this.product.getPrice() * (1 - this.discount / 100);
  }

  getDescription() {
    return `${this.product.getDescription()} - ${this.discount}% OFF`;
  }
}

export class TaxDecorator extends ProductDecorator {
  constructor(product: ProductComponent, private tax: number) {
    super(product);
  }

  getPrice() {
    return this.product.getPrice() * (1 + this.tax / 100);
  }

  getDescription() {
    return `${this.product.getDescription()} + IVA ${this.tax}%`;
  }
}

export class ShippingDecorator extends ProductDecorator {
  constructor(product: ProductComponent, private shipping: number) {
    super(product);
  }

  getPrice() {
    return this.product.getPrice() + this.shipping;
  }

  getDescription() {
    return `${this.product.getDescription()} + Envío`;
  }
}

// ==================== COMMAND ====================
export interface Command {
  execute(): Promise<void>;
  undo(): Promise<void>;
}

export class CommandManager {
  private history: Command[] = [];
  private index = -1;

  async executeCommand(cmd: Command) {
    await cmd.execute();
    this.history = this.history.slice(0, this.index + 1);
    this.history.push(cmd);
    this.index++;
  }

  async undo() {
    if (this.index >= 0) {
      await this.history[this.index].undo();
      this.index--;
    }
  }
}

// ==================== FACADE ====================
export class InventoryFacade {
  constructor(private api: any) {}

  async addProduct(product: ProductModel) {
    return this.api.createProduct(product);
  }
}

// ==================== REPOSITORY ====================
export class LocalStorageRepository {
  constructor(private prefix: string) {}

  save(key: string, data: any) {
    localStorage.setItem(`${this.prefix}:${key}`, JSON.stringify(data));
  }

  get(key: string) {
    const data = localStorage.getItem(`${this.prefix}:${key}`);
    return data ? JSON.parse(data) : null;
  }
}