"use strict";(self.webpackChunkcraftera_backend=self.webpackChunkcraftera_backend||[]).push([[9832],{35663(A,O,s){s.d(O,{B:()=>U,D:()=>B,H:()=>K,R:()=>y});var t=s(92132),E=s(42455),D=s(4198),g=s(55356),M=s(38413),P=s(83997),m=s(30893),r=s(51337),i=s(46270),o=s(9005),l=s(54894),d=s(39440),T=s(25524),_=s(63891);const c=(0,_.Ay)(P.s)`
  svg path {
    fill: ${({theme:a})=>a.colors.neutral600};
  }
`,W=({name:a})=>(0,t.jsxs)(P.s,{background:"primary100",borderStyle:"dashed",borderColor:"primary600",borderWidth:"1px",gap:3,hasRadius:!0,padding:3,shadow:"tableShadow",width:(0,r.a8)(300),children:[(0,t.jsx)(c,{alignItems:"center",background:"neutral200",borderRadius:"50%",height:6,justifyContent:"center",width:6,children:(0,t.jsx)(o.A,{width:`${8/16}rem`})}),(0,t.jsx)(m.o,{fontWeight:"bold",children:a})]}),B=()=>(0,t.jsx)(d.P,{renderItem:a=>{if(a.type===T.D.STAGE)return(0,t.jsx)(W,{name:typeof a.item=="string"?a.item:null})}}),y=({children:a})=>(0,t.jsx)(E.P,{children:(0,t.jsx)(M.g,{tabIndex:-1,children:(0,t.jsx)(D.s,{children:a})})}),U=({href:a})=>{const{formatMessage:C}=(0,l.A)();return(0,t.jsx)(r.N_,{startIcon:(0,t.jsx)(i.A,{}),to:a,children:C({id:"global.back",defaultMessage:"Back"})})},K=({title:a,subtitle:C,navigationAction:L,primaryAction:h})=>(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(r.x7,{name:a}),(0,t.jsx)(g.Q,{navigationAction:L,primaryAction:h,title:a,subtitle:C})]})},9832(A,O,s){s.d(O,{ProtectedReviewWorkflowsPage:()=>J});var t=s(92132),E=s(21272),D=s(88353),g=s(43064),M=s(83997),P=s(35513),m=s(25641),r=s(26127),i=s(90361),o=s(33363),l=s(40216),d=s(30893),T=s(98765),_=s(51337),c=s(41909),W=s(5194),B=s(50612),y=s(54894),U=s(17703),K=s(63891),a=s(39440),C=s(45044),L=s(35663),h=s(45084),k=s(25524),H=s(55294),ls=s(15126),Es=s(63299),ds=s(67014),Ds=s(59080),Ms=s(79275),Ps=s(14718),Os=s(82437),gs=s(61535),ms=s(5790),cs=s(12083),vs=s(35223),fs=s(5409),Ts=s(74930),Cs=s(2600),hs=s(48940),As=s(41286),Ws=s(51187),Ls=s(56336),Is=s(39404),Rs=s(58692),Bs=s(54257),ys=s(501),Us=s(57646),Ks=s(23120),js=s(44414),xs=s(25962),us=s(14664),ws=s(42588),ps=s(90325),Ss=s(62785),$s=s(87443),Ns=s(41032),zs=s(22957),Fs=s(93179),Gs=s(73055),ks=s(15747),Hs=s(85306),Qs=s(77965),Ys=s(26509),Js=s(84624),Vs=s(71210),Xs=s(32058),Zs=s(81185),bs=s(82261),qs=s(66450);const Q=(0,K.Ay)(_.N_)`
  align-items: center;
  height: ${(0,_.a8)(32)};
  display: flex;
  justify-content: center;
  padding: ${({theme:e})=>`${e.spaces[2]}}`};
  width: ${(0,_.a8)(32)};

  svg {
    height: ${(0,_.a8)(12)};
    width: ${(0,_.a8)(12)};

    path {
      fill: ${({theme:e})=>e.colors.neutral500};
    }
  }

  &:hover,
  &:focus {
    svg {
      path {
        fill: ${({theme:e})=>e.colors.neutral800};
      }
    }
  }
`,Y=()=>{const{formatMessage:e}=(0,y.A)(),{push:I}=(0,U.W6)(),{trackUsage:p}=(0,_.z1)(),[j,x]=E.useState(null),[V,R]=E.useState(!1),{collectionTypes:X,singleTypes:Z,isLoading:b}=(0,C.u)(),{meta:v,workflows:S,isLoading:u,deleteWorkflow:q}=(0,H.u)(),[ss,$]=E.useState(!1),{_unstableFormatAPIError:ts}=(0,_.wq)(),w=(0,_.hN)(),{getFeature:os,isLoading:N}=(0,a.m)(),es=(0,a.j)(n=>n.admin_app.permissions.settings?.["review-workflows"]),{allowedActions:{canCreate:z,canDelete:ns}}=(0,_.ec)(es),f=os("review-workflows")?.[k.C],_s=n=>[...X,...Z].find(G=>G.uid===n)?.info.displayName,as=n=>{x(n)},rs=()=>{x(null)},is=async()=>{if(j)try{$(!0);const n=await q({id:j});if("error"in n){w({type:"warning",message:ts(n.error)});return}x(null),w({type:"success",message:{id:"notification.success.deleted",defaultMessage:"Deleted"}})}catch{w({type:"warning",message:{id:"notification.error.unexpected",defaultMessage:"An error occurred"}})}finally{$(!1)}};return E.useEffect(()=>{!u&&!N&&f&&v&&v?.workflowCount>parseInt(f,10)&&R(!0)},[N,u,v,v?.workflowCount,f]),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(L.H,{primaryAction:z&&(0,t.jsx)(_.z9,{startIcon:(0,t.jsx)(W.A,{}),size:"S",to:"/settings/review-workflows/create",onClick:n=>{f&&v&&v?.workflowCount>=parseInt(f,10)?(n.preventDefault(),R(!0)):p("willCreateWorkflow")},children:e({id:"Settings.review-workflows.list.page.create",defaultMessage:"Create new workflow"})}),subtitle:e({id:"Settings.review-workflows.list.page.subtitle",defaultMessage:"Manage your content review process"}),title:e({id:"Settings.review-workflows.list.page.title",defaultMessage:"Review Workflows"})}),(0,t.jsxs)(L.R,{children:[u||b?(0,t.jsx)(M.s,{justifyContent:"center",children:(0,t.jsx)(g.a,{children:e({id:"Settings.review-workflows.page.list.isLoading",defaultMessage:"Workflows are loading"})})}):(0,t.jsxs)(P.X,{colCount:3,footer:z&&(0,t.jsx)(l.S,{icon:(0,t.jsx)(W.A,{}),onClick:()=>{f&&v&&v?.workflowCount>=parseInt(f,10)?R(!0):(I("/settings/review-workflows/create"),p("willCreateWorkflow"))},children:e({id:"Settings.review-workflows.list.page.create",defaultMessage:"Create new workflow"})}),rowCount:1,children:[(0,t.jsx)(r.d,{children:(0,t.jsxs)(i.Tr,{children:[(0,t.jsx)(o.Th,{children:(0,t.jsx)(d.o,{variant:"sigma",children:e({id:"Settings.review-workflows.list.page.list.column.name.title",defaultMessage:"Name"})})}),(0,t.jsx)(o.Th,{children:(0,t.jsx)(d.o,{variant:"sigma",children:e({id:"Settings.review-workflows.list.page.list.column.stages.title",defaultMessage:"Stages"})})}),(0,t.jsx)(o.Th,{children:(0,t.jsx)(d.o,{variant:"sigma",children:e({id:"Settings.review-workflows.list.page.list.column.contentTypes.title",defaultMessage:"Content Types"})})}),(0,t.jsx)(o.Th,{children:(0,t.jsx)(T.s,{children:e({id:"Settings.review-workflows.list.page.list.column.actions.title",defaultMessage:"Actions"})})})]})}),(0,t.jsx)(m.N,{children:S?.map(n=>(0,E.createElement)(i.Tr,{...(0,_.qM)({fn(F){F.target.nodeName!=="BUTTON"&&I(`/settings/review-workflows/${n.id}`)}}),key:`workflow-${n.id}`},(0,t.jsx)(o.Td,{width:(0,_.a8)(250),children:(0,t.jsx)(d.o,{textColor:"neutral800",fontWeight:"bold",ellipsis:!0,children:n.name})}),(0,t.jsx)(o.Td,{children:(0,t.jsx)(d.o,{textColor:"neutral800",children:n.stages.length})}),(0,t.jsx)(o.Td,{children:(0,t.jsx)(d.o,{textColor:"neutral800",children:(n?.contentTypes??[]).map(_s).join(", ")})}),(0,t.jsx)(o.Td,{children:(0,t.jsxs)(M.s,{alignItems:"center",justifyContent:"end",children:[(0,t.jsx)(Q,{to:`/settings/review-workflows/${n.id}`,"aria-label":e({id:"Settings.review-workflows.list.page.list.column.actions.edit.label",defaultMessage:"Edit {name}"},{name:n.name}),children:(0,t.jsx)(c.A,{})}),S.length>1&&ns&&(0,t.jsx)(D.K,{"aria-label":e({id:"Settings.review-workflows.list.page.list.column.actions.delete.label",defaultMessage:"Delete {name}"},{name:"Default workflow"}),icon:(0,t.jsx)(B.A,{}),noBorder:!0,onClick:()=>{as(String(n.id))}})]})})))})]}),(0,t.jsx)(_.TM,{bodyText:{id:"Settings.review-workflows.list.page.delete.confirm.body",defaultMessage:"If you remove this worfklow, all stage-related information will be removed for this content-type. Are you sure you want to remove it?"},isConfirmButtonLoading:ss,isOpen:!!j,onToggleDialog:rs,onConfirm:is}),(0,t.jsxs)(h.L.Root,{isOpen:V,onClose:()=>R(!1),children:[(0,t.jsx)(h.L.Title,{children:e({id:"Settings.review-workflows.list.page.workflows.limit.title",defaultMessage:"You\u2019ve reached the limit of workflows in your plan"})}),(0,t.jsx)(h.L.Body,{children:e({id:"Settings.review-workflows.list.page.workflows.limit.body",defaultMessage:"Delete a workflow or contact Sales to enable more workflows."})})]})]})]})},J=()=>{const e=(0,a.j)(I=>I.admin_app.permissions.settings?.["review-workflows"]?.main);return(0,t.jsx)(_.kz,{permissions:e,children:(0,t.jsx)(Y,{})})}},45044(A,O,s){s.d(O,{u:()=>m});var t=s(21272),E=s(51337),D=s(39440);const g=D.n.injectEndpoints({endpoints:r=>({getComponents:r.query({query:()=>({url:"/content-manager/components",method:"GET"}),transformResponse:i=>i.data}),getContentTypes:r.query({query:()=>({url:"/content-manager/content-types",method:"GET"}),transformResponse:i=>i.data})}),overrideExisting:!1}),{useGetComponentsQuery:M,useGetContentTypesQuery:P}=g;function m(){const{_unstableFormatAPIError:r}=(0,E.wq)(),i=(0,E.hN)(),o=M(),l=P();t.useEffect(()=>{l.error&&i({type:"warning",message:r(l.error)})},[l.error,r,i]),t.useEffect(()=>{o.error&&i({type:"warning",message:r(o.error)})},[o.error,r,i]);const d=o.isLoading||l.isLoading,T=t.useMemo(()=>(l?.data??[]).filter(c=>c.kind==="collectionType"&&c.isDisplayed),[l?.data]),_=t.useMemo(()=>(l?.data??[]).filter(c=>c.kind!=="collectionType"&&c.isDisplayed),[l?.data]);return{isLoading:d,components:t.useMemo(()=>o?.data??[],[o?.data]),collectionTypes:T,singleTypes:_}}},55294(A,O,s){s.d(O,{u:()=>E});var t=s(66450);function E(D={}){const{id:g="",...M}=D,{data:P,isLoading:m}=(0,t.c)({id:g,populate:"stages",...M}),[r]=(0,t.d)(),[i]=(0,t.e)(),[o]=(0,t.f)(),{workflows:l,meta:d}=P??{};return{meta:d,workflows:l,isLoading:m,createWorkflow:r,updateWorkflow:i,deleteWorkflow:o}}},40216(A,O,s){s.d(O,{S:()=>i});var t=s(92132),E=s(63891),D=s(94061),g=s(48653),M=s(83997),P=s(30893);const m=(0,E.Ay)(D.a)`
  height: ${24/16}rem;
  width: ${24/16}rem;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;

  svg {
    height: ${10/16}rem;
    width: ${10/16}rem;
  }

  svg path {
    fill: ${({theme:o})=>o.colors.primary600};
  }
`,r=(0,E.Ay)(D.a)`
  border-radius: 0 0 ${({theme:o})=>o.borderRadius} ${({theme:o})=>o.borderRadius};
  display: block;
  width: 100%;
  border: none;
`,i=({children:o,icon:l,...d})=>(0,t.jsxs)("div",{children:[(0,t.jsx)(g.c,{}),(0,t.jsx)(r,{as:"button",background:"primary100",padding:5,...d,children:(0,t.jsxs)(M.s,{children:[(0,t.jsx)(m,{"aria-hidden":!0,background:"primary200",children:l}),(0,t.jsx)(D.a,{paddingLeft:3,children:(0,t.jsx)(P.o,{variant:"pi",fontWeight:"bold",textColor:"primary600",children:o})})]})})]})}}]);
