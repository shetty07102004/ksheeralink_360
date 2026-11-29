from datetime import date, datetime, timedelta
from decimal import Decimal
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from app.dependencies.auth import get_current_active_user, require_roles
from app.schemas.insurance import *
from app.services.insurance_service import insurance_service

router=APIRouter(prefix='/insurance',tags=['Insurance'])
def farmer(user): return user['role']=='farmer'
def convert(error): raise HTTPException(400,str(error))

@router.get('/providers',response_model=list[InsuranceProvider])
async def providers(): return list(insurance_service.providers.values())
@router.post('/providers',response_model=InsuranceProvider,status_code=201,dependencies=[Depends(require_roles('super_admin'))])
async def create_provider(payload:InsuranceProviderCreate): return insurance_service._new(insurance_service.providers,payload,status=InsuranceStatus.ACTIVE)
@router.get('/products',response_model=list[InsuranceProduct])
async def products(provider_id:str|None=None): return [x for x in insurance_service.products.values() if not provider_id or x['provider_id']==provider_id]
@router.post('/products',response_model=InsuranceProduct,status_code=201,dependencies=[Depends(require_roles('insurance_officer','super_admin'))])
async def create_product(payload:InsuranceProductCreate):
    if payload.provider_id not in insurance_service.providers: raise HTTPException(404,'Provider not found')
    return insurance_service._new(insurance_service.products,payload,status=InsuranceStatus.ACTIVE)
@router.get('/eligibility',response_model=EligibilityResponse)
async def eligibility(product_id:str,animal_id:str,user=Depends(get_current_active_user)):
    return insurance_service.eligibility(user,product_id,animal_id)
@router.post('/applications',response_model=PolicyApplication,status_code=201)
async def apply(payload:PolicyApplicationCreate,user=Depends(require_roles('farmer'))):
    try:return insurance_service.application(user,payload)
    except ValueError as e: convert(e)
@router.get('/applications',response_model=list[PolicyApplication])
async def applications(user=Depends(get_current_active_user)):
    return [x for x in insurance_service.applications.values() if user['role']!='farmer' or x['farmer_id']==user['id']]
@router.post('/applications/{application_id}/approve',response_model=PolicyResponse)
async def approve(application_id:str,user=Depends(require_roles('insurance_officer','society_admin','state_admin','super_admin'))):
    app=insurance_service.applications.get(application_id)
    if not app: raise HTTPException(404,'Application not found')
    if app['status'] not in (InsuranceStatus.SUBMITTED,InsuranceStatus.UNDER_REVIEW): raise HTTPException(400,'Invalid application state')
    product=insurance_service.products[app['product_id']]; policy=insurance_service._new(insurance_service.policies,PolicyResponse(id='x',application_id=application_id,farmer_id=app['farmer_id'],animal_id=app['animal_id'],policy_number=f'POL-{uuid4().hex[:10].upper()}',status=InsuranceStatus.ACTIVE,premium=app['premium'],coverage_limit=product['coverage_limit'],start_date=app['requested_start'],end_date=app['requested_end'],created_at=datetime.utcnow()),status=InsuranceStatus.ACTIVE); app['status']=InsuranceStatus.APPROVED; return policy
@router.get('/policies',response_model=list[PolicyResponse])
async def policies(user=Depends(get_current_active_user)): return [x for x in insurance_service.policies.values() if user['role']!='farmer' or x['farmer_id']==user['id']]
@router.post('/claims',response_model=ClaimResponse,status_code=201)
async def claim(payload:ClaimCreate,user=Depends(require_roles('farmer'))):
    try:return insurance_service.create_claim(user,payload)
    except ValueError as e: convert(e)
@router.get('/claims',response_model=list[ClaimResponse])
async def claims(user=Depends(get_current_active_user)): return [x for x in insurance_service.claims.values() if user['role']!='farmer' or x['farmer_id']==user['id']]
@router.post('/claims/{claim_id}/review',response_model=ClaimResponse)
async def review(claim_id:str,payload:ClaimReview,user=Depends(require_roles('insurance_officer','society_admin','state_admin','super_admin'))):
    claim=insurance_service.claims.get(claim_id)
    if not claim: raise HTTPException(404,'Claim not found')
    if payload.decision not in ('approve','reject'): raise HTTPException(400,'Decision must be approve or reject')
    claim['status']=ClaimStatus.APPROVED if payload.decision=='approve' else ClaimStatus.REJECTED; claim['approved_amount']=payload.approved_amount or claim['claimed_amount']; claim['updated_at']=datetime.utcnow(); return claim
@router.post('/claims/{claim_id}/settle',response_model=SettlementResponse)
async def settle(claim_id:str,user=Depends(require_roles('insurance_officer','super_admin'))):
    try:return insurance_service.settle(user,claim_id)
    except ValueError as e: convert(e)
@router.get('/dashboard',response_model=InsuranceDashboard)
async def dashboard(user=Depends(get_current_active_user)): return insurance_service.dashboard(user['id'] if user['role']=='farmer' else None)
@router.get('/analytics',response_model=InsuranceAnalytics)
async def analytics(user=Depends(require_roles('insurance_officer','society_admin','state_admin','super_admin'))):
    claims=list(insurance_service.claims.values()); approved=sum(x['status']==ClaimStatus.APPROVED for x in claims); return {'policy_count':len(insurance_service.policies),'claim_count':len(claims),'approval_rate':Decimal(approved)/Decimal(len(claims)) if claims else Decimal('0'),'settlement_total':sum((x['amount'] for x in insurance_service.settlements.values()),Decimal('0')),'claims_by_type':{}}
