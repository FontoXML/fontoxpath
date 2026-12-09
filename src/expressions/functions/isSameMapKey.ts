import isSubtypeOf from '../dataTypes/isSubtypeOf';
import Value, { ValueType } from '../dataTypes/Value';
import { Decimal } from '../dataTypes/valueTypes/Decimal';

export default function isSameMapKey(k1: Value, k2: Value): boolean {
	const k1IsStringLike =
		isSubtypeOf(k1.type, ValueType.XSSTRING) ||
		isSubtypeOf(k1.type, ValueType.XSANYURI) ||
		isSubtypeOf(k1.type, ValueType.XSUNTYPEDATOMIC);
	const k2IsStringLike =
		isSubtypeOf(k2.type, ValueType.XSSTRING) ||
		isSubtypeOf(k2.type, ValueType.XSANYURI) ||
		isSubtypeOf(k2.type, ValueType.XSUNTYPEDATOMIC);

	if (k1IsStringLike && k2IsStringLike) {
		// fn:codepoint-equal is ===
		return k1.value === k2.value;
	}

	const k1IsNumeric =
		isSubtypeOf(k1.type, ValueType.XSDECIMAL) ||
		isSubtypeOf(k1.type, ValueType.XSDOUBLE) ||
		isSubtypeOf(k1.type, ValueType.XSFLOAT);
	const k2IsNumeric =
		isSubtypeOf(k2.type, ValueType.XSDECIMAL) ||
		isSubtypeOf(k2.type, ValueType.XSDOUBLE) ||
		isSubtypeOf(k2.type, ValueType.XSFLOAT);
	if (k1IsNumeric && k2IsNumeric) {
		const k1IsFinite = !(typeof k1.value === 'number' && !Number.isFinite(k1.value));
		const k2IsFinite = !(typeof k2.value === 'number' && !Number.isFinite(k2.value));
		if (!k1IsFinite || !k2IsFinite) {
			// NaN, INF and -INF cannot be cast to xs:decimal. NaN equals NaN for map keys;
			// infinities only equal the same infinity. A finite and non-finite never match.
			if (k1IsFinite !== k2IsFinite) {
				return false;
			}
			return (Number.isNaN(k1.value) && Number.isNaN(k2.value)) || k1.value === k2.value;
		}
		return Decimal.coerce(k1.value).equals(Decimal.coerce(k2.value));
	}
	// TODO: dateTime

	const k1IsOther =
		isSubtypeOf(k1.type, ValueType.XSBOOLEAN) ||
		isSubtypeOf(k1.type, ValueType.XSHEXBINARY) ||
		isSubtypeOf(k1.type, ValueType.XSDURATION) ||
		isSubtypeOf(k1.type, ValueType.XSQNAME) ||
		isSubtypeOf(k1.type, ValueType.XSNOTATION);
	const k2IsOther =
		isSubtypeOf(k2.type, ValueType.XSBOOLEAN) ||
		isSubtypeOf(k2.type, ValueType.XSHEXBINARY) ||
		isSubtypeOf(k2.type, ValueType.XSDURATION) ||
		isSubtypeOf(k2.type, ValueType.XSQNAME) ||
		isSubtypeOf(k2.type, ValueType.XSNOTATION);
	if (k1IsOther && k2IsOther) {
		return k1.value === k2.value;
	}

	return false;
}
