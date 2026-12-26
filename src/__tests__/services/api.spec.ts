describe('API base URL', () => {
  afterEach(() => {
    jest.resetModules();
    jest.dontMock('react-native');
  });

  it('should use the Android emulator host alias on Android', () => {
    jest.doMock('react-native', () => ({
      Platform: { OS: 'android' },
    }));

    // eslint-disable-next-line global-require
    const api = require('../../services/api').default;

    expect(api.defaults.baseURL).toBe('http://10.0.2.2:3333');
  });

  it('should use localhost on iOS', () => {
    jest.doMock('react-native', () => ({
      Platform: { OS: 'ios' },
    }));

    // eslint-disable-next-line global-require
    const api = require('../../services/api').default;

    expect(api.defaults.baseURL).toBe('http://localhost:3333');
  });
});

export {};
