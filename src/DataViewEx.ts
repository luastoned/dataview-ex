import { clamp, isDefined } from 'std-kit';

export class DataViewEx<TArrayBuffer extends ArrayBufferLike & { BYTES_PER_ELEMENT?: never }> extends DataView<TArrayBuffer> {
  // #region Fields & Constructor

  private _littleEndian: boolean;
  private readonly _decoder: TextDecoder;
  private readonly _encoder: TextEncoder;

  // Internal cursor to mimic a stream-like interface
  private _cursor = 0;

  /**
   * Constructs a new DataViewEx.
   * @param buffer       The underlying ArrayBuffer (or ArrayBuffer-like).
   * @param byteOffset   Offset in bytes to the first byte in `buffer`.
   * @param byteLength   The length of the view in bytes.
   * @param littleEndian Default endianness for multi-byte ops (defaults to true).
   */
  constructor(buffer: TArrayBuffer, byteOffset?: number, byteLength?: number, littleEndian = true) {
    super(buffer, byteOffset, byteLength);
    this._littleEndian = littleEndian;
    this._decoder = new TextDecoder(); // Defaults to 'utf-8'
    this._encoder = new TextEncoder(); // Defaults to 'utf-8'
  }

  // #endregion

  // #region Endianness

  /**
   * Sets the default endianness for multi-byte operations.
   */
  public setEndianness(littleEndian: boolean): void {
    this._littleEndian = littleEndian;
  }

  /**
   * Retrieves the current default endianness.
   */
  public getEndianness(): boolean {
    return this._littleEndian;
  }

  // #endregion

  // #region Cursor / Position Management

  /**
   * Returns the current cursor position.
   */
  public getCursor(): number {
    return this._cursor;
  }

  /**
   * Sets the cursor to an absolute position (clamped to [0, this.byteLength]).
   */
  public setCursor(position: number): void {
    this._cursor = clamp(position, 0, this.byteLength);
  }

  /**
   * Moves the cursor by the specified delta (can be negative).
   */
  public moveCursor(delta: number): void {
    this.setCursor(this._cursor + delta);
  }

  /**
   * Resets the cursor to 0.
   */
  public resetCursor(): void {
    this._cursor = 0;
  }

  // #endregion

  // #region Private Helpers

  private decodeBytes(bytes: readonly number[]): string {
    return this._decoder.decode(Uint8Array.from(bytes));
  }

  private getByteSlice(offset: number, length: number): Uint8Array {
    return new Uint8Array(this.buffer, this.byteOffset + offset, length);
  }

  private getReadableLength(offset: number, length: number): number {
    return clamp(length, 0, this.byteLength - offset);
  }

  private readAtCursor<TResult>(byteLength: number, reader: (offset: number) => TResult): TResult {
    const offset = this._cursor;
    const value = reader(offset);
    this._cursor += byteLength;
    return value;
  }

  private readNullTerminatedBytes(offset: number, maxLength?: number): { readonly bytes: readonly number[]; readonly nextOffset: number } {
    const bytes: number[] = [];
    let nextOffset = offset;

    while (nextOffset < this.byteLength) {
      const value = super.getUint8(nextOffset);
      nextOffset += 1;

      if (value === 0) {
        break;
      }

      bytes.push(value);
      if (isDefined(maxLength) && bytes.length >= maxLength) {
        break;
      }
    }

    return { bytes, nextOffset };
  }

  private writeAtCursor(byteLength: number, writer: (offset: number) => void): void {
    const offset = this._cursor;
    writer(offset);
    this._cursor += byteLength;
  }

  // #endregion

  // #region Offset-based Getters/Setters

  // 8-bit
  public override getInt8(byteOffset: number): number {
    return super.getInt8(byteOffset);
  }

  public getUInt8(byteOffset: number): number {
    return super.getUint8(byteOffset);
  }

  public override setInt8(byteOffset: number, value: number): void {
    super.setInt8(byteOffset, value);
  }

  public setUInt8(byteOffset: number, value: number): void {
    super.setUint8(byteOffset, value);
  }

  // 16-bit
  public override getInt16(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getInt16(byteOffset, littleEndian);
  }

  public getUInt16(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getUint16(byteOffset, littleEndian);
  }

  public override setInt16(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setInt16(byteOffset, value, littleEndian);
  }

  public setUInt16(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setUint16(byteOffset, value, littleEndian);
  }

  // 32-bit
  public override getInt32(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getInt32(byteOffset, littleEndian);
  }

  public getUInt32(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getUint32(byteOffset, littleEndian);
  }

  public override setInt32(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setInt32(byteOffset, value, littleEndian);
  }

  public setUInt32(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setUint32(byteOffset, value, littleEndian);
  }

  // 64-bit BigInt
  public getInt64(byteOffset: number, littleEndian = this._littleEndian): bigint {
    return super.getBigInt64(byteOffset, littleEndian);
  }

  public getUInt64(byteOffset: number, littleEndian = this._littleEndian): bigint {
    return super.getBigUint64(byteOffset, littleEndian);
  }

  public setInt64(byteOffset: number, value: bigint, littleEndian = this._littleEndian): void {
    super.setBigInt64(byteOffset, value, littleEndian);
  }

  public setUInt64(byteOffset: number, value: bigint, littleEndian = this._littleEndian): void {
    super.setBigUint64(byteOffset, value, littleEndian);
  }

  // float32 / float64
  public override getFloat32(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getFloat32(byteOffset, littleEndian);
  }

  public override setFloat32(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setFloat32(byteOffset, value, littleEndian);
  }

  public override getFloat64(byteOffset: number, littleEndian = this._littleEndian): number {
    return super.getFloat64(byteOffset, littleEndian);
  }

  public override setFloat64(byteOffset: number, value: number, littleEndian = this._littleEndian): void {
    super.setFloat64(byteOffset, value, littleEndian);
  }

  // #endregion

  // #region Cursor-based Getters/Setters

  // 8-bit
  public readInt8(): number {
    return this.readAtCursor(1, (offset) => super.getInt8(offset));
  }

  public readUInt8(): number {
    return this.readAtCursor(1, (offset) => super.getUint8(offset));
  }

  public writeInt8(value: number): void {
    this.writeAtCursor(1, (offset) => {
      super.setInt8(offset, value);
    });
  }

  public writeUInt8(value: number): void {
    this.writeAtCursor(1, (offset) => {
      super.setUint8(offset, value);
    });
  }

  // 16-bit
  public readInt16(littleEndian = this._littleEndian): number {
    return this.readAtCursor(2, (offset) => super.getInt16(offset, littleEndian));
  }

  public readUInt16(littleEndian = this._littleEndian): number {
    return this.readAtCursor(2, (offset) => super.getUint16(offset, littleEndian));
  }

  public writeInt16(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(2, (offset) => {
      super.setInt16(offset, value, littleEndian);
    });
  }

  public writeUInt16(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(2, (offset) => {
      super.setUint16(offset, value, littleEndian);
    });
  }

  // 32-bit
  public readInt32(littleEndian = this._littleEndian): number {
    return this.readAtCursor(4, (offset) => super.getInt32(offset, littleEndian));
  }

  public readUInt32(littleEndian = this._littleEndian): number {
    return this.readAtCursor(4, (offset) => super.getUint32(offset, littleEndian));
  }

  public writeInt32(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(4, (offset) => {
      super.setInt32(offset, value, littleEndian);
    });
  }

  public writeUInt32(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(4, (offset) => {
      super.setUint32(offset, value, littleEndian);
    });
  }

  // 64-bit BigInt
  public readInt64(littleEndian = this._littleEndian): bigint {
    return this.readAtCursor(8, (offset) => super.getBigInt64(offset, littleEndian));
  }

  public readUInt64(littleEndian = this._littleEndian): bigint {
    return this.readAtCursor(8, (offset) => super.getBigUint64(offset, littleEndian));
  }

  public writeInt64(value: bigint, littleEndian = this._littleEndian): void {
    this.writeAtCursor(8, (offset) => {
      super.setBigInt64(offset, value, littleEndian);
    });
  }

  public writeUInt64(value: bigint, littleEndian = this._littleEndian): void {
    this.writeAtCursor(8, (offset) => {
      super.setBigUint64(offset, value, littleEndian);
    });
  }

  // float32 / float64
  public readFloat32(littleEndian = this._littleEndian): number {
    return this.readAtCursor(4, (offset) => super.getFloat32(offset, littleEndian));
  }

  public writeFloat32(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(4, (offset) => {
      super.setFloat32(offset, value, littleEndian);
    });
  }

  public readFloat64(littleEndian = this._littleEndian): number {
    return this.readAtCursor(8, (offset) => super.getFloat64(offset, littleEndian));
  }

  public writeFloat64(value: number, littleEndian = this._littleEndian): void {
    this.writeAtCursor(8, (offset) => {
      super.setFloat64(offset, value, littleEndian);
    });
  }

  // #endregion

  // #region String Helpers (Offset-based)

  /**
   * Reads a null-terminated UTF-8 string at the provided offset within this view.
   * Stops on `\0` or end-of-buffer. Does NOT affect cursor.
   */
  public getStringZ(offset: number, maxLength?: number): string {
    const { bytes } = this.readNullTerminatedBytes(offset, maxLength);
    return this.decodeBytes(bytes);
  }

  /**
   * Writes a UTF-8 string plus `\0` at the provided offset within this view.
   * Does NOT affect cursor.
   */
  public setStringZ(offset: number, value: string): void {
    let pos = offset;
    const encoded = this._encoder.encode(value);
    for (let i = 0; i < encoded.length; i++) {
      super.setUint8(pos++, encoded[i]);
    }

    // null terminator
    super.setUint8(pos, 0);
  }

  /**
   * Reads a fixed-length UTF-8 string from the provided offset within this view,
   * ignoring null terminators, always reading `length` bytes (clamped if needed).
   * Does NOT affect cursor.
   */
  public getFixedString(offset: number, length: number): string {
    if (length <= 0) {
      return '';
    }

    const sliceLength = this.getReadableLength(offset, length);

    if (sliceLength <= 0) {
      return '';
    }

    return this._decoder.decode(this.getByteSlice(offset, sliceLength));
  }

  /**
   * Writes a fixed-length UTF-8 string at the provided offset within this view.
   * If shorter than `length`, extra bytes are zeroed.
   * If longer, it is truncated. Does NOT affect cursor.
   */
  public setFixedString(offset: number, value: string, length: number): void {
    if (length <= 0) {
      return;
    }

    const encoded = this._encoder.encode(value);
    let pos = offset;

    let i = 0;
    for (; i < length && i < encoded.length; i++) {
      super.setUint8(pos++, encoded[i]);
    }

    for (; i < length; i++) {
      super.setUint8(pos++, 0);
    }
  }

  // #endregion

  // #region String Helpers (Cursor-based)

  /**
   * Reads a null-terminated UTF-8 string from the current cursor.
   * Stops on `\0` or the end of buffer. Advances `_cursor` by however many bytes were read.
   */
  public readStringZ(maxLength?: number): string {
    const { bytes, nextOffset } = this.readNullTerminatedBytes(this._cursor, maxLength);
    this._cursor = nextOffset;
    return this.decodeBytes(bytes);
  }

  /**
   * Writes a UTF-8 string plus a null terminator at the current cursor,
   * advancing the cursor by the total written.
   */
  public writeStringZ(value: string): void {
    const encoded = this._encoder.encode(value);
    for (let i = 0; i < encoded.length; i++) {
      super.setUint8(this._cursor++, encoded[i]);
    }

    // Null terminator
    super.setUint8(this._cursor++, 0);
  }

  /**
   * Reads a fixed-length UTF-8 string from the current cursor,
   * not stopping at null. Exactly `length` bytes are read.
   * Advances `_cursor` by `length` (clamped if necessary).
   */
  public readFixedString(length: number): string {
    if (length <= 0) {
      return '';
    }

    const sliceLength = this.getReadableLength(this._cursor, length);

    const slice = this.getByteSlice(this._cursor, sliceLength);
    this._cursor += sliceLength;

    return this._decoder.decode(slice);
  }

  /**
   * Writes a fixed-length UTF-8 string from the current cursor.
   * If `value` is shorter than `length`, extra bytes are zeroed.
   * If longer, it is truncated. Advances `_cursor` by `length`.
   */
  public writeFixedString(value: string, length: number): void {
    if (length <= 0) {
      return;
    }

    const encoded = this._encoder.encode(value);
    let i = 0;

    for (; i < length && i < encoded.length; i++) {
      super.setUint8(this._cursor++, encoded[i]);
    }

    // Fill any remainder with zeros
    for (; i < length; i++) {
      super.setUint8(this._cursor++, 0);
    }
  }

  // #endregion

  // #region Buffer Helpers

  /**
   * Convenience getter for the underlying ArrayBuffer reference.
   * @deprecated Use the native `buffer` property instead.
   */
  public get bufferRef(): TArrayBuffer {
    return this.buffer;
  }

  /**
   * Creates a Uint8Array scoped to this view.
   */
  public toUint8Array(): Uint8Array {
    return this.getByteSlice(0, this.byteLength);
  }

  /**
   * Convenience getter for the underlying ArrayBufferView.
   * @deprecated Use `toUint8Array()` instead.
   */
  public get bufferView(): Uint8Array {
    return this.toUint8Array();
  }

  /**
   * Copies `length` bytes from another DataViewEx to this DataViewEx
   * using offsets relative to each view. Does not affect either cursor.
   */
  public copyFrom(source: DataViewEx<TArrayBuffer>, sourceOffset: number, targetOffset: number, length: number): void {
    this.getByteSlice(targetOffset, length).set(source.getByteSlice(sourceOffset, length));
  }

  /**
   * Copies `length` bytes from this DataViewEx to another DataViewEx
   * using offsets relative to each view. Does not affect either cursor.
   */
  public copyTo(target: DataViewEx<TArrayBuffer>, targetOffset: number, sourceOffset: number, length: number): void {
    target.getByteSlice(targetOffset, length).set(this.getByteSlice(sourceOffset, length));
  }

  /**
   * Creates a new DataViewEx referencing a sub-range of this DataView's buffer.
   * The returned view shares the same underlying ArrayBuffer.
   * Does not affect `_cursor`.
   */
  public slice(subOffset: number, subLength: number): DataViewEx<TArrayBuffer> {
    return new DataViewEx(this.buffer, this.byteOffset + subOffset, subLength, this._littleEndian);
  }

  // #endregion
}
