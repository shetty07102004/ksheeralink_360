import asyncio
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from uuid import NAMESPACE_URL, uuid5

from sqlalchemy import select

from app.auth.service import _identifier_key, _mobile_key
from app.core.config import settings
from app.core.demo import (
    DEMO_FARMER_EMAIL,
    DEMO_FARMER_IDENTIFIER,
    DEMO_FARMER_MOBILE,
    DEMO_FARMER_NAME,
    DEMO_FARMER_USER_ID,
    DEMO_REFERENCE_DATE,
)
from app.database.session import SessionLocal
from app.models.auth import AuthUser
from app.models.farmer_portal import (
    FarmerAppointmentRecord,
    FarmerCollectionRecord,
    FarmerCouponRecord,
    FarmerLedgerEntry,
    FarmerLivestockRecord,
    FarmerNewsRecord,
    FarmerNotificationRecord,
    FarmerOrderItemRecord,
    FarmerOrderRecord,
    FarmerPaymentRecord,
    FarmerProductRecord,
    FarmerProfileRecord,
    FarmerSchemeRecord,
    FarmerSettingsRecord,
)


def stable_id(kind: str, reference: str) -> str:
    return str(uuid5(NAMESPACE_URL, f"ksheeralink-demo:{kind}:{reference}"))


def milk_rate(fat: Decimal, snf: Decimal) -> Decimal:
    return (settings.demo_milk_base_rate + fat * settings.demo_milk_fat_factor + snf * settings.demo_milk_snf_factor).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def seed_collection_values(reference_date: date):
    days = [date(2026, 7, 1) + timedelta(days=offset) for offset in range(62)]
    days.extend(reference_date - timedelta(days=offset) for offset in range(6, -1, -1))
    index = 0
    for collected_on in days:
        for shift, collected_time in (("morning", time(5, 30)), ("evening", time(17, 30))):
            quantity = Decimal(72 + (index * 17) % 85) / Decimal(10)
            fat = Decimal(32 + (index * 7) % 16) / Decimal(10)
            snf = Decimal(82 + (index * 5) % 10) / Decimal(10)
            clr = Decimal(278 + (index * 11) % 17) / Decimal(10)
            milk_type = "buffalo" if index % 13 == 0 else "cow"
            rate = milk_rate(fat, snf)
            amount = (quantity * rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            collection_id = stable_id("collection", f"{collected_on.isoformat()}:{shift}")
            yield {
                "id": collection_id,
                "farmer_id": DEMO_FARMER_USER_ID,
                "collection_number": f"COL-{collected_on:%Y%m%d}-{index + 1:05d}",
                "receipt_id": f"RCP-{collection_id[:12].upper()}",
                "sample_number": index * 13 % 59 + 1,
                "collection_center_id": "DEMO-CENTER-169",
                "collection_center": "Narasipura Demo Collection Center",
                "collected_at": datetime.combine(collected_on, collected_time, tzinfo=timezone.utc),
                "collection_date": collected_on,
                "session": shift,
                "milk_type": milk_type,
                "quantity_litres": quantity,
                "fat_percent": fat,
                "snf_percent": snf,
                "clr": clr,
                "rate_per_litre": rate,
                "total_amount": amount,
                "collection_mode": "manual" if index % 19 == 0 else "auto",
                "edited": index == 99,
                "status": "recorded",
                "quality_status": "passed",
            }
            index += 1


async def ensure_record(db, model, record_id: str, **values):
    current = await db.get(model, record_id)
    if current is None:
        db.add(model(id=record_id, **values))
        return True
    return False


async def seed_demo_farmer() -> None:
    if settings.environment.lower() not in {"development", "test"}:
        raise RuntimeError("Demo farmer seeding is restricted to development and test environments")
    reference_date = date.fromisoformat(DEMO_REFERENCE_DATE)
    async with SessionLocal() as db:
        user = await db.get(AuthUser, DEMO_FARMER_USER_ID)
        if user is None:
            existing = await db.execute(select(AuthUser.id).where(AuthUser.identifier_key == _identifier_key(DEMO_FARMER_IDENTIFIER)))
            if existing.scalar_one_or_none():
                raise RuntimeError("Demo Farmer ID is already assigned to a different account")
            user = AuthUser(
                id=DEMO_FARMER_USER_ID,
                identifier=DEMO_FARMER_IDENTIFIER,
                identifier_key=_identifier_key(DEMO_FARMER_IDENTIFIER),
                full_name=DEMO_FARMER_NAME,
                role="FARMER",
                password_hash=None,
                mobile_number=DEMO_FARMER_MOBILE,
                mobile_key=_mobile_key(DEMO_FARMER_MOBILE),
                email=DEMO_FARMER_EMAIL,
                preferred_language="en",
                village="Narasipura Demo Village",
                address="Mysuru district · Demo address",
                status="active",
                otp_consumed=True,
            )
            db.add(user)

        profile = await db.get(FarmerProfileRecord, DEMO_FARMER_USER_ID)
        if profile is None:
            db.add(FarmerProfileRecord(
                user_id=DEMO_FARMER_USER_ID,
                farmer_id=DEMO_FARMER_IDENTIFIER,
                village="Narasipura Demo Village",
                taluk="Narasipura Demo Taluk",
                district="Mysuru Demo District",
                society_id="DEMO-SOCIETY-169",
                society_name="Mysuru Demo Milk Society",
                collection_center_id="DEMO-CENTER-169",
                collection_center="Narasipura Demo Collection Center",
            ))
        if await db.get(FarmerSettingsRecord, DEMO_FARMER_USER_ID) is None:
            db.add(FarmerSettingsRecord(
                user_id=DEMO_FARMER_USER_ID,
                notification_preferences={"milk_collection": True, "payments": True, "veterinary": True, "livestock_health": True, "orders": True, "coupons": True, "news": True, "schemes": True},
                ui_preferences={"theme": "system", "font_size": "normal", "contrast": "standard", "language": "en"},
                livestock_preferences={"vaccination_reminders": True, "appointment_reminders": True, "pregnancy_reminders": True, "calving_reminders": True, "insurance_reminders": True},
                bank_details={"bank_name": "KsheeraLink Demo Cooperative Bank", "account_holder": DEMO_FARMER_NAME, "account_last4": "0426", "masked_account_number": "•••• •••• 0426", "ifsc": "KLMF0000000", "verification_status": "not_verified", "change_request_status": "none", "demo_account": True},
            ))

        product_specs = [
            ("DEMO-FEED-25", "Cattle feed · 25 kg", "Cattle feed", "Balanced feed blend for the simulated catalogue.", Decimal("620.00"), 39, "bag", "/products/demo-cattle-feed.png"),
            ("DEMO-MINERAL-1", "Mineral mixture · 1 kg", "Mineral mixtures", "Illustrative mineral supplement product.", Decimal("440.00"), 28, "pack", "/products/demo-mineral-mixture.png"),
            ("DEMO-FODDER-1", "Fodder seed · 1 kg", "Fodder seeds", "Demo seed pack for the product catalogue.", Decimal("180.00"), 42, "pack", "/products/demo-fodder-seed.png"),
            ("DEMO-DAIRY-1", "Stainless milk can · 20 L", "Dairy supplies", "Sample dairy supply item; no real supplier is represented.", Decimal("850.00"), 12, "unit", "/products/demo-milk-can.png"),
            ("DEMO-CARE-1", "Livestock care kit", "Livestock care", "Illustrative care kit with no medical claims.", Decimal("320.00"), 24, "kit", "/products/demo-care-kit.png"),
        ]
        products = {}
        for sku, name, category, description, price, stock, unit, image_url in product_specs:
            product_id = stable_id("product", sku)
            item = await db.get(FarmerProductRecord, product_id)
            if item is None:
                item = FarmerProductRecord(id=product_id, sku=sku, name=name, category=category, description=description, image_url=image_url, price=price, stock=stock, unit=unit, status="active")
                db.add(item)
            elif item.image_url != image_url:
                item.image_url = image_url
            products[sku] = item

        coupon_specs = [
            ("DEMO10", "10% off eligible demo orders", "percent", Decimal("10.00"), Decimal("500.00"), date(2026, 8, 1), date(2026, 12, 31), 50, 1),
            ("WELCOME50", "₹50 off eligible demo orders", "fixed", Decimal("50.00"), Decimal("250.00"), date(2026, 8, 1), date(2026, 12, 31), 25, 0),
            ("PAST10", "Expired illustrative campaign", "percent", Decimal("10.00"), Decimal("0.00"), date(2026, 6, 1), date(2026, 7, 31), 10, 0),
        ]
        for code, description, discount_type, discount_value, minimum, starts, ends, limit, redeemed in coupon_specs:
            coupon_id = stable_id("coupon", code)
            if await db.get(FarmerCouponRecord, coupon_id) is None:
                db.add(FarmerCouponRecord(id=coupon_id, code=code, description=description, discount_type=discount_type, discount_value=discount_value, minimum_order=minimum, starts_on=starts, ends_on=ends, usage_limit=limit, redeemed_count=redeemed, status="active"))

        livestock_specs = [
            ("DEMO-COW-041", "Malli", "cow", "Hallikar", Decimal("4.0")),
            ("DEMO-COW-052", "Nandi", "cow", "Jersey cross", Decimal("3.5")),
            ("DEMO-BUF-017", "Gowri", "buffalo", "Murrah", Decimal("5.0")),
        ]
        livestock_rows = {}
        for tag, name, species, breed, age in livestock_specs:
            animal_id = stable_id("livestock", tag)
            item = await db.get(FarmerLivestockRecord, animal_id)
            if item is None:
                item = FarmerLivestockRecord(id=animal_id, farmer_id=DEMO_FARMER_USER_ID, tag_number=tag, name=name, species=species, breed=breed, age_years=age, status="active")
                db.add(item)
            livestock_rows[tag] = item

        collections_by_month: dict[tuple[int, int], Decimal] = {}
        collection_total = Decimal(0)
        for values in seed_collection_values(reference_date):
            record_id = values["id"]
            if await db.get(FarmerCollectionRecord, record_id) is None:
                db.add(FarmerCollectionRecord(**values))
            collection_total += values["total_amount"]
            month_key = (values["collection_date"].year, values["collection_date"].month)
            collections_by_month[month_key] = collections_by_month.get(month_key, Decimal(0)) + values["total_amount"]
            ledger_id = stable_id("ledger-collection", record_id)
            if await db.get(FarmerLedgerEntry, ledger_id) is None:
                db.add(FarmerLedgerEntry(id=ledger_id, farmer_id=DEMO_FARMER_USER_ID, transaction_type="milk_collection", direction="credit", amount=values["total_amount"], description=f"Milk collection credit · {values['session'].title()} {values['collection_date']:%d %b %Y}", reference_number=f"COL:{record_id}", occurred_at=values["collected_at"]))

        payment_periods = [
            (date(2026, 7, 1), date(2026, 7, 31), "completed", datetime(2026, 8, 5, 10, tzinfo=timezone.utc)),
            (date(2026, 8, 1), date(2026, 8, 31), "pending", None),
            (date(2026, 10, 1), reference_date, "pending", None),
        ]
        for start, end, status, settled_at in payment_periods:
            gross = collections_by_month.get((start.year, start.month), Decimal(0)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            if gross <= 0:
                continue
            payment_ref = f"PAY-DEMO-{start:%Y-%m}"
            payment_id = stable_id("payment", payment_ref)
            if await db.get(FarmerPaymentRecord, payment_id) is None:
                db.add(FarmerPaymentRecord(id=payment_id, farmer_id=DEMO_FARMER_USER_ID, payment_reference=payment_ref, period_start=start, period_end=end, gross_earnings=gross, total_deductions=Decimal("0.00"), net_payable=gross, status=status, payment_method="simulated", simulated=True, settlement_date=settled_at, created_at=datetime.combine(end, time(12), tzinfo=timezone.utc)))
            if status == "completed":
                ledger_id = stable_id("ledger-payment", payment_ref)
                if await db.get(FarmerLedgerEntry, ledger_id) is None:
                    db.add(FarmerLedgerEntry(id=ledger_id, farmer_id=DEMO_FARMER_USER_ID, transaction_type="payment", direction="debit", amount=gross, description="Simulated milk payment settlement", reference_number=f"PAY:{payment_id}", occurred_at=settled_at))

        order_id = stable_id("order", "seed-order-2026-01")
        order = await db.get(FarmerOrderRecord, order_id)
        if order is None:
            product = products["DEMO-FEED-25"]
            product.stock = max(0, product.stock - 1)
            subtotal = Decimal(product.price)
            discount = (subtotal * Decimal("0.10")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            tax = ((subtotal - discount) * settings.demo_store_tax_rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            order = FarmerOrderRecord(id=order_id, farmer_id=DEMO_FARMER_USER_ID, order_number="ORD-DEMO-2026-0001", idempotency_key="seed-order-2026-01", coupon_code="DEMO10", subtotal=subtotal, discount=discount, tax=tax, total=subtotal - discount + tax, status="completed", payment_status="simulated", simulated=True, created_at=datetime(2026, 9, 12, 10, tzinfo=timezone.utc))
            db.add(order)
            db.add(FarmerOrderItemRecord(id=stable_id("order-item", order_id), order_id=order_id, product_id=product.id, product_name=product.name, quantity=1, unit_price=product.price, amount=subtotal))

        appointment_specs = [
            ("DEMO-COW-041", date(2026, 10, 31), time(10, 30), "General health check-up", "Routine demo check-up request", "requested"),
            ("DEMO-COW-052", date(2026, 8, 12), time(11, 0), "Vaccination", "Illustrative historical appointment", "completed"),
        ]
        for tag, appointment_date, start_time, appointment_type, issue, status in appointment_specs:
            appointment_id = stable_id("appointment", f"{tag}:{appointment_date.isoformat()}:{start_time.isoformat()}")
            if await db.get(FarmerAppointmentRecord, appointment_id) is None:
                animal = livestock_rows[tag]
                db.add(FarmerAppointmentRecord(id=appointment_id, farmer_id=DEMO_FARMER_USER_ID, livestock_id=animal.id, livestock_tag=tag, livestock_name=animal.name, appointment_type=appointment_type, appointment_date=appointment_date, start_time=start_time, issue_description=issue, doctor_name=None, status=status, created_at=datetime.combine(appointment_date, start_time, tzinfo=timezone.utc), updated_at=datetime.combine(appointment_date, start_time, tzinfo=timezone.utc)))

        news_items = [
            ("Demo society notice: collection-record guide", "Illustrative guidance on reading quantity, fat, SNF, CLR, rate, and amount fields in a member collection record. This is not an official society notice.", "education", "KsheeraLink demo content"),
            ("Demo dairy learning: clean milk handling", "Sample educational content about clean collection practices. Verify operational instructions with your local dairy society.", "dairy_education", "KsheeraLink demo content"),
            ("Demo livestock care reminder", "Illustrative reminder to contact a qualified veterinarian for animal-health advice. No diagnosis or treatment is provided.", "livestock_care", "KsheeraLink demo content"),
        ]
        for index, (title, description, category, issuer) in enumerate(news_items):
            news_id = stable_id("news", title)
            if await db.get(FarmerNewsRecord, news_id) is None:
                db.add(FarmerNewsRecord(id=news_id, title=title, description=description, category=category, published_at=datetime(2026, 10, 20 - index, 9, tzinfo=timezone.utc), issuing_organization=issuer, source_label="Illustrative demo content — not an official notice", is_demo=True, status="published"))

        scheme_items = [
            ("Illustrative dairy equipment support example", "A sample scheme-style entry for demonstrating the page layout. It is not a government-approved program.", "equipment", "Eligibility and benefit details are not verified. Contact the relevant department for current information.", "No verified benefits are available in this demo.", ["Identity document (illustrative only)", "Society membership proof (illustrative only)"], "Use this page only as a demonstration. Confirm the official application process with a government source.", "Illustrative demo record — not government guidance"),
            ("Illustrative livestock care awareness example", "A sample educational entry about checking official livestock health services.", "livestock", "No eligibility criteria have been verified for this example.", "No benefits or deadlines are represented.", [], "Contact a qualified local veterinarian or official department for current guidance.", "Illustrative demo record — not government guidance"),
        ]
        for name, description, category, eligibility, benefits, documents, procedure, source in scheme_items:
            scheme_id = stable_id("scheme", name)
            if await db.get(FarmerSchemeRecord, scheme_id) is None:
                db.add(FarmerSchemeRecord(id=scheme_id, name=name, description=description, category=category, eligibility=eligibility, benefits=benefits, required_documents=documents, application_procedure=procedure, source_label=source, official_url=None, deadline=None, is_verified=False, status="published"))

        notification_items = [
            ("milk_collection", "Demo collection history ready", "Historical collection records are available in this simulated account.", "collection", stable_id("collection", f"{reference_date.isoformat()}:evening")),
            ("payments", "Payment history is simulated", "Payment periods and passbook entries are sample records; no bank transfer is represented.", "payment", stable_id("payment", "PAY-DEMO-2026-08")),
            ("veterinary", "Appointment request awaiting review", "The October demo appointment is a request, not a veterinary confirmation.", "appointment", stable_id("appointment", f"DEMO-COW-041:{date(2026, 10, 31).isoformat()}:{time(10, 30).isoformat()}")),
        ]
        for index, (category, title, message, related_type, related_id) in enumerate(notification_items):
            notification_id = stable_id("notification", f"seed:{category}:{related_id}")
            if await db.get(FarmerNotificationRecord, notification_id) is None:
                db.add(FarmerNotificationRecord(id=notification_id, farmer_id=DEMO_FARMER_USER_ID, category=category, title=title, message=message, related_type=related_type, related_id=related_id, is_read=index > 0, created_at=datetime(2026, 10, 29 - index, 8, tzinfo=timezone.utc)))

        await db.commit()
        print(f"Seeded demo farmer {DEMO_FARMER_IDENTIFIER} with stable synthetic records through {reference_date.isoformat()}.")
        print("No real phone, bank account, payment, government scheme, or external delivery is represented.")


if __name__ == "__main__":
    asyncio.run(seed_demo_farmer())
