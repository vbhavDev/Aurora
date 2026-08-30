import { describe, it, expect } from 'vitest';
import {
  ServiceToken,
  InjectionToken,
  ServiceLifetime,
  IProvider,
  ValueProvider,
  ClassProvider,
  FactoryProvider,
  AliasProvider,
  DependencyDescriptor,
} from '@aurora/contracts';
import {
  validateToken,
  validateDescriptor,
  validateProvider,
  InvalidTokenError,
  ProviderValidationError,
  InvalidProviderError,
} from '../src/dependency';

describe('Dependency Injection Provider Model', () => {
  describe('InjectionToken', () => {
    it('should be constructed with a debugging name', () => {
      const token = new InjectionToken<string>('MyTestToken');
      expect(token.name).toBe('MyTestToken');
      expect(typeof token.symbol).toBe('symbol');
      expect(token.symbol.toString()).toBe('Symbol(MyTestToken)');
    });

    it('should prevent accidental collisions via unique symbols', () => {
      const token1 = new InjectionToken<number>('Key');
      const token2 = new InjectionToken<number>('Key');
      expect(token1).not.toBe(token2);
      expect(token1.symbol).not.toBe(token2.symbol);
    });

    it('should throw if name is empty or invalid', () => {
      expect(() => new InjectionToken<any>('')).toThrow();
      expect(() => new InjectionToken<any>(null as any)).toThrow();
    });
  });

  describe('validateToken', () => {
    it('should accept valid InjectionTokens and ServiceTokens', () => {
      const injectionToken = new InjectionToken<number>('T1');
      const serviceToken = new ServiceToken<number>('T2');
      class MyClass {}

      expect(() => validateToken(injectionToken)).not.toThrow();
      expect(() => validateToken(serviceToken)).not.toThrow();
      expect(() => validateToken(MyClass)).not.toThrow();
    });

    it('should reject plain strings and non-constructors', () => {
      expect(() => validateToken('plain-string')).toThrow(InvalidTokenError);
      expect(() => validateToken(123)).toThrow(InvalidTokenError);
      expect(() => validateToken({})).toThrow(InvalidTokenError);
      expect(() => validateToken(undefined)).toThrow(InvalidTokenError);
      expect(() => validateToken(null)).toThrow(InvalidTokenError);
      expect(() => validateToken(() => {})).toThrow(InvalidTokenError); // Arrow function without prototype
    });
  });

  describe('validateDescriptor', () => {
    it('should accept valid descriptors with standard and optional flags', () => {
      const token = new InjectionToken<string>('T');
      const desc1: DependencyDescriptor = { token };
      const desc2: DependencyDescriptor = { token, optional: true, lazy: false, collection: true };

      expect(() => validateDescriptor(desc1)).not.toThrow();
      expect(() => validateDescriptor(desc2)).not.toThrow();
    });

    it('should reject invalid descriptors missing token or with wrong types', () => {
      const token = new InjectionToken<string>('T');
      expect(() => validateDescriptor({} as any)).toThrow(ProviderValidationError);
      expect(() => validateDescriptor({ token: 'string-token' })).toThrow(ProviderValidationError);
      expect(() => validateDescriptor({ token, optional: 'yes' as any })).toThrow(
        ProviderValidationError
      );
      expect(() => validateDescriptor({ token, lazy: 'no' as any })).toThrow(
        ProviderValidationError
      );
      expect(() => validateDescriptor({ token, collection: 1 as any })).toThrow(
        ProviderValidationError
      );
      expect(() => validateDescriptor(null)).toThrow(ProviderValidationError);
    });
  });

  describe('validateProvider', () => {
    const token = new InjectionToken<string>('T');

    describe('ValueProvider', () => {
      it('should validate value providers with correct lifetime', () => {
        const provider: ValueProvider<string> = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
        };
        expect(() => validateProvider(provider)).not.toThrow();
      });

      it('should reject value providers with incorrect lifetime', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useValue: 'Hello',
        };
        expect(() => validateProvider(provider)).toThrow(ProviderValidationError);
      });
    });

    describe('ClassProvider', () => {
      class TestService {}

      it('should validate class providers with correct lifetime and class constructor', () => {
        const provider: ClassProvider<any> = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useClass: TestService,
        };
        expect(() => validateProvider(provider)).not.toThrow();

        const transientProvider: ClassProvider<any> = {
          token,
          lifetime: ServiceLifetime.Transient,
          dependencies: [],
          useClass: TestService,
        };
        expect(() => validateProvider(transientProvider)).not.toThrow();
      });

      it('should reject class providers with Value or Factory lifetime', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useClass: TestService,
        };
        expect(() => validateProvider(provider)).toThrow(ProviderValidationError);
      });

      it('should reject class providers with invalid useClass type', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useClass: 'not-a-class' as any,
        };
        expect(() => validateProvider(provider)).toThrow(ProviderValidationError);
      });
    });

    describe('FactoryProvider', () => {
      const factory = () => 'instance';

      it('should validate factory providers', () => {
        const provider: FactoryProvider<string> = {
          token,
          lifetime: ServiceLifetime.Factory,
          dependencies: [],
          useFactory: factory,
        };
        expect(() => validateProvider(provider)).not.toThrow();
      });

      it('should reject factory providers with invalid useFactory', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Factory,
          dependencies: [],
          useFactory: 'not-a-fn' as any,
        };
        expect(() => validateProvider(provider)).toThrow(ProviderValidationError);
      });
    });

    describe('AliasProvider', () => {
      const targetToken = new InjectionToken<string>('Target');

      it('should validate alias providers', () => {
        const provider: AliasProvider<string> = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useExisting: targetToken,
        };
        expect(() => validateProvider(provider)).not.toThrow();
      });

      it('should reject alias providers with incorrect lifetime or target token', () => {
        const provider1 = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useExisting: targetToken,
        };
        expect(() => validateProvider(provider1)).toThrow(ProviderValidationError);

        const provider2 = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useExisting: 'invalid-token' as any,
        };
        expect(() => validateProvider(provider2)).toThrow(ProviderValidationError);
      });
    });

    describe('General Provider Rules', () => {
      it('should reject providers with zero strategies', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
        };
        expect(() => validateProvider(provider)).toThrow(InvalidProviderError);
      });

      it('should reject providers with multiple strategies', () => {
        const provider = {
          token,
          lifetime: ServiceLifetime.Singleton,
          dependencies: [],
          useValue: 'Hello',
          useClass: class {},
        };
        expect(() => validateProvider(provider)).toThrow(InvalidProviderError);
      });

      it('should reject invalid lifetimes', () => {
        const provider = {
          token,
          lifetime: 'InvalidLifetime' as any,
          useValue: 'Hello',
        };
        expect(() => validateProvider(provider)).toThrow(ProviderValidationError);
      });

      it('should validate valid metadata fields', () => {
        const provider: ValueProvider<string> = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
          metadata: {
            module: 'Core',
            plugin: 'MyPlugin',
            version: '1.0.0',
            tags: ['tag1', 'tag2'],
            priority: 10,
            experimental: true,
            owner: 'Architect',
          },
        };
        expect(() => validateProvider(provider)).not.toThrow();
      });

      it('should reject invalid metadata types', () => {
        const provider1 = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
          metadata: 'not-an-object' as any,
        };
        expect(() => validateProvider(provider1)).toThrow(ProviderValidationError);

        const provider2 = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
          metadata: { tags: [123] as any },
        };
        expect(() => validateProvider(provider2)).toThrow(ProviderValidationError);

        const provider3 = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
          metadata: { priority: 'high' as any },
        };
        expect(() => validateProvider(provider3)).toThrow(ProviderValidationError);

        const provider4 = {
          token,
          lifetime: ServiceLifetime.Value,
          dependencies: [],
          useValue: 'Hello',
          metadata: { experimental: 'true' as any },
        };
        expect(() => validateProvider(provider4)).toThrow(ProviderValidationError);
      });

      it('should validate nested dependency descriptors successfully', () => {
        const depToken = new InjectionToken<number>('Dep');
        const provider: ValueProvider<string> = {
          token,
          lifetime: ServiceLifetime.Value,
          useValue: 'Hello',
          dependencies: [
            { token: depToken, optional: true },
            { token: class {}, lazy: true },
          ],
        };
        expect(() => validateProvider(provider)).not.toThrow();
      });

      it('should reject invalid dependencies structures', () => {
        const provider1 = {
          token,
          lifetime: ServiceLifetime.Value,
          useValue: 'Hello',
          dependencies: 'not-an-array' as any,
        };
        expect(() => validateProvider(provider1)).toThrow(ProviderValidationError);

        const provider2 = {
          token,
          lifetime: ServiceLifetime.Value,
          useValue: 'Hello',
          dependencies: [{ optional: true } as any], // Missing token
        };
        expect(() => validateProvider(provider2)).toThrow(ProviderValidationError);
      });
    });
  });
});
