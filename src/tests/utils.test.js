import { parseCoordinates } from '../utils.js';

describe('parseCoordinates', () => {
    test('должен парсить координаты с пробелом после запятой', () => {
        const result = parseCoordinates('51.50851, −0.12572');
        expect(result).toEqual({
            latitude: 51.50851,
            longitude: -0.12572
        });
    });

    test('должен парсить координаты без пробела после запятой', () => {
        const result = parseCoordinates('51.50851,−0.12572');
        expect(result).toEqual({
            latitude: 51.50851,
            longitude: -0.12572
        });
    });

    test('должен парсить координаты в квадратных скобках', () => {
        const result = parseCoordinates('[51.50851, −0.12572]');
        expect(result).toEqual({
            latitude: 51.50851,
            longitude: -0.12572
        });
    });

    test('должен парсить координаты с дополнительными пробелами', () => {
        const result = parseCoordinates('  51.50851  ,  −0.12572  ');
        expect(result).toEqual({
            latitude: 51.50851,
            longitude: -0.12572
        });
    });

    test('должен выбрасывать исключение для пустой строки', () => {
        expect(() => parseCoordinates('')).toThrow('Входные данные должны быть строкой');
    });

    test('должен выбрасывать исключение для null', () => {
        expect(() => parseCoordinates(null)).toThrow('Входные данные должны быть строкой');
    });

    test('должен выбрасывать исключение для нестроковых данных', () => {
        expect(() => parseCoordinates(123)).toThrow('Входные данные должны быть строкой');
    });

    test('должен выбрасывать исключение для формата без запятой', () => {
        expect(() => parseCoordinates('51.50851 −0.12572')).toThrow('Неверный формат координат. Ожидается: широта, долгота');
    });

    test('должен выбрасывать исключение для формата с тремя значениями', () => {
        expect(() => parseCoordinates('51.50851, −0.12572, 100')).toThrow('Неверный формат координат. Ожидается: широта, долгота');
    });

    test('должен выбрасывать исключение для нечисловых значений', () => {
        expect(() => parseCoordinates('abc, def')).toThrow('Координаты должны быть числами');
    });

    test('должен выбрасывать исключение для широты вне диапазона', () => {
        expect(() => parseCoordinates('91.0, 0.0')).toThrow('Широта должна быть в диапазоне от -90 до 90');
        expect(() => parseCoordinates('-91.0, 0.0')).toThrow('Широта должна быть в диапазоне от -90 до 90');
    });

    test('должен выбрасывать исключение для долготы вне диапазона', () => {
        expect(() => parseCoordinates('0.0, 181.0')).toThrow('Долгота должна быть в диапазоне от -180 до 180');
        expect(() => parseCoordinates('0.0, -181.0')).toThrow('Долгота должна быть в диапазоне от -180 до 180');
    });

    test('должен обрабатывать граничные значения', () => {
        expect(parseCoordinates('90.0, 180.0')).toEqual({
            latitude: 90.0,
            longitude: 180.0
        });
        
        expect(parseCoordinates('-90.0, -180.0')).toEqual({
            latitude: -90.0,
            longitude: -180.0
        });
    });

    test('должен обрабатывать отрицательные координаты', () => {
        const result = parseCoordinates('-45.12345, -73.67890');
        expect(result).toEqual({
            latitude: -45.12345,
            longitude: -73.67890
        });
    });

    test('должен обрабатывать смешанные знаки', () => {
        const result = parseCoordinates('45.12345, -73.67890');
        expect(result).toEqual({
            latitude: 45.12345,
            longitude: -73.67890
        });
    });
});
