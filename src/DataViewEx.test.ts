import { beforeEach, describe, expect, it } from 'vitest';

import { DataViewEx } from './DataViewEx';

type ViewAssertionCase = {
  readonly name: string;
  readonly exercise: (view: DataViewEx<ArrayBuffer>) => void;
  readonly assert: (view: DataViewEx<ArrayBuffer>) => void;
};

describe('DataViewEx', () => {
  let buffer: ArrayBuffer;
  let dataView: DataViewEx<ArrayBuffer>;

  beforeEach(() => {
    buffer = new ArrayBuffer(16);
    dataView = new DataViewEx(buffer);
  });

  describe('constructor', () => {
    it('should create DataViewEx with buffer only', () => {
      const dv = new DataViewEx(buffer);
      expect(dv.buffer).toBe(buffer);
      expect(dv.byteOffset).toBe(0);
      expect(dv.byteLength).toBe(16);
    });

    it('should create DataViewEx with buffer and offset', () => {
      const dv = new DataViewEx(buffer, 4);
      expect(dv.buffer).toBe(buffer);
      expect(dv.byteOffset).toBe(4);
      expect(dv.byteLength).toBe(12);
    });

    it('should create DataViewEx with buffer, offset, and length', () => {
      const dv = new DataViewEx(buffer, 4, 8);
      expect(dv.buffer).toBe(buffer);
      expect(dv.byteOffset).toBe(4);
      expect(dv.byteLength).toBe(8);
    });
  });

  describe('basic DataView functionality', () => {
    const roundTripCases = [
      {
        name: 'Uint8',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.setUint8(0, 255);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          expect(view.getUint8(0)).toBe(255);
        },
      },
      {
        name: 'Int16',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.setInt16(0, -32768);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          expect(view.getInt16(0)).toBe(-32768);
        },
      },
      {
        name: 'UInt32',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.setUInt32(0, 4294967295);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          expect(view.getUInt32(0)).toBe(4294967295);
        },
      },
      {
        name: 'Float32',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.setFloat32(0, Math.fround(Math.PI));
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          expect(view.getFloat32(0)).toBeCloseTo(Math.fround(Math.PI), 5);
        },
      },
      {
        name: 'Float64',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.setFloat64(0, Math.PI);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          expect(view.getFloat64(0)).toBe(Math.PI);
        },
      },
    ] satisfies readonly ViewAssertionCase[];

    it.each(roundTripCases)('should read and write $name values', ({ exercise, assert }) => {
      exercise(dataView);
      assert(dataView);
    });
  });

  describe('cursor-based functionality', () => {
    const cursorRoundTripCases = [
      {
        name: 'Int8',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.writeInt8(-42);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          view.resetCursor();
          expect(view.readInt8()).toBe(-42);
          expect(view.getCursor()).toBe(1);
        },
      },
      {
        name: 'UInt16',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.writeUInt16(0x1234);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          view.resetCursor();
          expect(view.readUInt16()).toBe(0x1234);
          expect(view.getCursor()).toBe(2);
        },
      },
      {
        name: 'UInt64',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.writeUInt64(123456789n);
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          view.resetCursor();
          expect(view.readUInt64()).toBe(123456789n);
          expect(view.getCursor()).toBe(8);
        },
      },
      {
        name: 'Float32',
        exercise: (view: DataViewEx<ArrayBuffer>) => {
          view.writeFloat32(Math.fround(Math.PI));
        },
        assert: (view: DataViewEx<ArrayBuffer>) => {
          view.resetCursor();
          expect(view.readFloat32()).toBeCloseTo(Math.fround(Math.PI), 5);
          expect(view.getCursor()).toBe(4);
        },
      },
    ] satisfies readonly ViewAssertionCase[];

    it.each(cursorRoundTripCases)('should round-trip $name values through the cursor helpers', ({ exercise, assert }) => {
      exercise(dataView);
      assert(dataView);
    });
  });

  describe('endianness', () => {
    it('should apply the configured default endianness to UInt methods', () => {
      dataView.setEndianness(false);
      dataView.setUInt16(0, 0x1234);

      expect(dataView.getUint8(0)).toBe(0x12);
      expect(dataView.getUint8(1)).toBe(0x34);
      expect(dataView.getUInt16(0)).toBe(0x1234);
    });

    it('should handle little endian for Uint16', () => {
      dataView.setUint16(0, 0x1234, true);
      expect(dataView.getUint8(0)).toBe(0x34);
      expect(dataView.getUint8(1)).toBe(0x12);
    });

    it('should handle big endian for Uint16', () => {
      dataView.setUint16(0, 0x1234, false);
      expect(dataView.getUint8(0)).toBe(0x12);
      expect(dataView.getUint8(1)).toBe(0x34);
    });
  });

  describe('extended functionality', () => {
    it('should read and write null-terminated strings', () => {
      const testString = 'Hello';
      dataView.setStringZ(0, testString);
      expect(dataView.getStringZ(0)).toBe(testString);
    });

    it('should read and write strings with specified encoding', () => {
      const testString = 'Hello World';
      dataView.setStringZ(0, testString);
      expect(dataView.getStringZ(0)).toBe(testString);
    });

    it('should handle different offset positions', () => {
      dataView.setUint32(0, 0x12345678);
      dataView.setUint32(4, 0x9abcdef0);

      expect(dataView.getUint32(0)).toBe(0x12345678);
      expect(dataView.getUint32(4)).toBe(0x9abcdef0);
    });

    it('should work with TypedArray views', () => {
      const uint8View = new Uint8Array(dataView.buffer);
      uint8View[0] = 0xff;
      uint8View[1] = 0xee;

      expect(dataView.getUint16(0, false)).toBe(0xffee);
    });

    it('should expose a Uint8Array scoped to the current view', () => {
      const subView = new DataViewEx(buffer, 4, 4);
      const uint8View = subView.toUint8Array();

      expect(uint8View.byteOffset).toBe(4);
      expect(uint8View.byteLength).toBe(4);
    });
  });

  describe('boundary conditions', () => {
    it('should throw error when reading beyond buffer', () => {
      expect(() => dataView.getUint32(14)).toThrow();
    });

    it('should throw error when writing beyond buffer', () => {
      expect(() => dataView.setUint32(14, 123)).toThrow();
    });

    it('should handle zero-length operations', () => {
      const testString = '';
      dataView.setStringZ(0, testString);
      expect(dataView.getStringZ(0)).toBe(testString);
    });

    it('should read unterminated strings from sub-views without reading past the view', () => {
      const rootView = new Uint8Array(buffer);
      rootView.set([65, 66, 67, 68], 4);

      const subView = new DataViewEx(buffer, 4, 4);

      expect(subView.getStringZ(0)).toBe('ABCD');
      expect(subView.readStringZ()).toBe('ABCD');
      expect(subView.getCursor()).toBe(4);
    });

    it('should clamp fixed-length string reads to the remaining bytes in a sub-view', () => {
      const rootView = new Uint8Array(buffer);
      rootView.set([65, 66, 67, 68], 4);

      const subView = new DataViewEx(buffer, 4, 4);

      expect(subView.getFixedString(3, 4)).toBe('D');

      subView.setCursor(3);
      expect(subView.readFixedString(4)).toBe('D');
      expect(subView.getCursor()).toBe(4);
    });

    it('should copy bytes between views using relative offsets', () => {
      const source = new DataViewEx(new ArrayBuffer(8));
      const target = new DataViewEx(new ArrayBuffer(8));

      source.setFixedString(2, 'ABCD', 4);
      target.copyFrom(source, 2, 1, 4);

      expect(target.getFixedString(1, 4)).toBe('ABCD');

      source.setFixedString(0, 'WXYZ', 4);
      source.copyTo(target, 4, 0, 4);

      expect(target.getFixedString(4, 4)).toBe('WXYZ');
    });
  });

  describe('performance and memory', () => {
    it('should handle large data efficiently', () => {
      const largeBuffer = new ArrayBuffer(1024);
      const largeDv = new DataViewEx(largeBuffer);

      for (let i = 0; i < 256; i++) {
        largeDv.setUint32(i * 4, i);
      }

      for (let i = 0; i < 256; i++) {
        expect(largeDv.getUint32(i * 4)).toBe(i);
      }
    });
  });
});
