/* System by Dave — production mount for the shared application Rail. */
(function(root){
  'use strict';

  var CONSOLE_SELECT_EVENT='sbd:rail-console-select';
  var CONSOLE_ACTIVE_EVENT='sbd:console-snapshot-active';

  function eventTrigger(event){
    return event&&(event.currentTarget||event.target)||null;
  }

  function safeStorage(){
    try{return root.localStorage||null;}
    catch(error){return null;}
  }

  function mount(options){
    options=options||{};
    var documentRef=options.document||root.document;
    var host=options.host||(documentRef&&documentRef.querySelector('[data-sbd-rail-host]'));
    var dialogHost=options.dialogHost||(documentRef&&documentRef.querySelector('[data-sbd-rail-dialogs]'));
    var rail=options.rail||root.SBD_RAIL;
    var dialogs=options.dialogs||root.SBD_RAIL_DIALOGS;
    var registry=options.registry||root.SBD_REGISTRY;

    if(!host) return {ok:false,code:'host-missing'};
    if(!dialogHost||!rail||!dialogs||!registry){
      host.setAttribute('data-rail-state','unavailable');
      return {ok:false,code:'dependency-missing'};
    }

    var currentRef=options.currentRef||host.getAttribute('data-current-ref')||'';
    var sourceUrl=options.sourceUrl||(root.location&&root.location.href)||'';
    var baseUrl=options.baseUrl;
    if(!baseUrl){
      try{baseUrl=new URL('/',sourceUrl).href;}
      catch(error){baseUrl='/';}
    }
    var storage=Object.prototype.hasOwnProperty.call(options,'storage')?options.storage:safeStorage();
    var eventTarget=options.eventTarget||root;
    var store=rail.createPreferenceStore({registry:registry,storage:storage});
    var sections=rail.createSections(storage);
    var rendered=null;
    var controller=null;

    function route(reference){
      return dialogs.resolveRoute(reference,{registry:registry,baseUrl:baseUrl,sourceUrl:sourceUrl});
    }

    function resolvedHref(entry){
      var result=route(entry.ref);
      if(result.ok) return result.href;
      if(entry&&entry.namespace==='guide'&&typeof dialogs.resolveSiteHref==='function'){
        var site=dialogs.resolveSiteHref(entry.href,{baseUrl:baseUrl,sourceUrl:sourceUrl});
        if(site.ok) return site.href;
      }
      return entry.href;
    }

    function selectionEvent(entry){
      var detail={ref:entry.ref,namespace:entry.namespace,consoleId:entry.namespace==='console'?entry.id:null,toolId:entry.namespace==='tool'?entry.id:null,href:resolvedHref(entry)};
      if(typeof root.CustomEvent==='function') return new root.CustomEvent(CONSOLE_SELECT_EVENT,{detail:detail,cancelable:true});
      if(documentRef&&typeof documentRef.createEvent==='function'){
        var event=documentRef.createEvent('CustomEvent');
        event.initCustomEvent(CONSOLE_SELECT_EVENT,false,true,detail);
        return event;
      }
      return null;
    }

    function setCurrent(reference,state){
      if(reference===currentRef) return;
      currentRef=reference;
      host.setAttribute('data-current-ref',reference);
      if(controller&&typeof controller.setCurrentRef==='function') controller.setCurrentRef(reference);
      if(rendered) renderRail(state||rendered.state);
    }

    function renderedEntry(reference){
      var entries=rendered&&rendered.entries||[];
      for(var i=0;i<entries.length;i++) if(entries[i].getAttribute&&entries[i].getAttribute('data-rail-ref')===reference) return entries[i];
      return null;
    }

    function navigate(entry,event){
      if(!entry||(entry.namespace!=='console'&&entry.namespace!=='tool'&&entry.namespace!=='toolbox')||!eventTarget||typeof eventTarget.dispatchEvent!=='function') return;
      if(event&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||(typeof event.button==='number'&&event.button!==0))) return;
      var trigger=eventTrigger(event);
      var fromRail=!!(rendered&&rendered.entries&&rendered.entries.indexOf(trigger)!==-1);
      var signal=selectionEvent(entry);
      if(!signal) return;
      var continueNavigation=eventTarget.dispatchEvent(signal);
      if(continueNavigation&&!signal.defaultPrevented) return;
      if(event&&typeof event.preventDefault==='function') event.preventDefault();
      if(rail.rememberRecent&&(entry.namespace==='console'||entry.namespace==='tool')) rail.rememberRecent(storage,registry.recentKey,{ref:entry.ref,label:entry.label,detail:''});
      setCurrent(entry.ref);
      if(controller&&typeof controller.closeAllApps==='function') controller.closeAllApps();
      if(fromRail){var replacement=renderedEntry(entry.ref);if(replacement&&typeof replacement.focus==='function') replacement.focus();}
    }

    function activeSnapshot(event){
      var reference=event&&event.detail&&event.detail.ref;
      if(reference==='toolbox'){setCurrent('toolbox');return;}
      var entry=typeof reference==='string'?rail.resolveRef(reference,registry):null;
      if(entry&&(entry.namespace==='console'||entry.namespace==='tool')) setCurrent(reference);
    }

    function renderRail(state){
      var previous=rendered;
      var allAppsTrigger=controller&&typeof controller.getAllAppsTrigger==='function'?controller.getAllAppsTrigger():null;
      var customizeTrigger=controller&&typeof controller.getCustomizeTrigger==='function'?controller.getCustomizeTrigger():null;
      rendered=rail.render(host,{
        registry:registry,
        preferenceStore:store,
        sections:sections,
        state:state,
        currentRef:currentRef,
        toolboxHref:(function(){var result=route('toolbox');return result.ok?result.href:'/av-suite.html?entry=toolbox';}()),
        resolveHref:resolvedHref,
        onNavigate:navigate,
        onOpenPanel:function(type){
          var detail={type:type};
          var signal=typeof root.CustomEvent==='function'?new root.CustomEvent('sbd:rail-open-panel',{detail:detail,cancelable:true}):null;
          if(signal&&eventTarget&&typeof eventTarget.dispatchEvent==='function') eventTarget.dispatchEvent(signal);
          if(rail.rememberRecent) rail.rememberRecent(storage,registry.recentKey,{ref:'panel:'+type,label:type,detail:''});
        },
        appsDialogId:'sbdRailAllApps',
        onAllApps:function(event){controller.openAllApps(eventTrigger(event));},
        onCustomize:function(event){controller.openCustomize(eventTrigger(event));},
        onResetPreferences:function(){
          sections.setAll(false);
          var result=store.reset();
          renderRail(result.state);
          if(rendered&&rendered.rail&&typeof rendered.rail.focus==='function') rendered.rail.focus();
        }
      });
      if(controller&&previous){
        if(typeof controller.setAllAppsTrigger==='function'){
          if(allAppsTrigger===previous.launcher) allAppsTrigger=rendered.launcher;
          else allAppsTrigger=rendered.allAppsButton;
          controller.setAllAppsTrigger(allAppsTrigger);
        }
        if(typeof controller.setCustomizeTrigger==='function'){
          if(customizeTrigger===previous.launcher) customizeTrigger=rendered.launcher;
          else if(customizeTrigger===previous.allAppsButton) customizeTrigger=rendered.allAppsButton;
          else customizeTrigger=rendered.customizeButton;
          controller.setCustomizeTrigger(customizeTrigger);
        }
      }
      host.setAttribute('data-rail-state','ready');
      return rendered;
    }

    try{
      controller=dialogs.create({
        container:dialogHost,
        registry:registry,
        preferenceStore:store,
        sections:sections,
        draftStorage:storage,
        eventTarget:eventTarget,
        currentRef:currentRef,
        baseUrl:baseUrl,
        sourceUrl:sourceUrl,
        idPrefix:'sbdRail',
        onNavigate:navigate,
        onPreferencesChange:function(result){
          renderRail(result&&result.state);
        }
      });
      if(eventTarget&&typeof eventTarget.addEventListener==='function') eventTarget.addEventListener(CONSOLE_ACTIVE_EVENT,activeSnapshot);
      renderRail();
      var alive=true;
      var shortQuery=null;
      function onShortChange(){
        if(!alive||!rendered) return;
        var top=rendered.rail&&typeof rendered.rail.scrollTop==='number'?rendered.rail.scrollTop:0;
        renderRail(rendered.state);
        if(rendered&&rendered.rail) rendered.rail.scrollTop=top;
      }
      try{
        if(root.matchMedia){
          shortQuery=root.matchMedia('(max-height: 800px)');
          if(shortQuery.addEventListener) shortQuery.addEventListener('change',onShortChange);
          else if(shortQuery.addListener) shortQuery.addListener(onShortChange);
        }
      }catch(error){shortQuery=null;}
      return {
        ok:true,
        store:store,
        controller:controller,
        rendered:function(){return rendered;},
        destroy:function(){
          alive=false;
          if(shortQuery){
            if(shortQuery.removeEventListener) shortQuery.removeEventListener('change',onShortChange);
            else if(shortQuery.removeListener) shortQuery.removeListener(onShortChange);
          }
          if(eventTarget&&typeof eventTarget.removeEventListener==='function') eventTarget.removeEventListener(CONSOLE_ACTIVE_EVENT,activeSnapshot);
          if(controller) controller.destroy();
          if(rendered) rendered.destroy();
          host.removeAttribute('data-rail-state');
        }
      };
    }catch(error){
      if(eventTarget&&typeof eventTarget.removeEventListener==='function') eventTarget.removeEventListener(CONSOLE_ACTIVE_EVENT,activeSnapshot);
      if(controller&&typeof controller.destroy==='function') controller.destroy();
      host.setAttribute('data-rail-state','unavailable');
      if(root.console&&typeof root.console.error==='function') root.console.error('Application Rail unavailable.',error);
      return {ok:false,code:'mount-failed',error:error};
    }
  }

  function autoMount(){
    if(root.__SBD_RAIL_INSTANCE__) return root.__SBD_RAIL_INSTANCE__;
    var instance=mount();
    if(instance.ok) root.__SBD_RAIL_INSTANCE__=instance;
    return instance;
  }

  root.SBD_RAIL_MOUNT={version:'sbd.rail.mount.v1',mount:mount,autoMount:autoMount};
  if(root.document){
    if(root.document.readyState==='loading') root.document.addEventListener('DOMContentLoaded',autoMount,{once:true});
    else autoMount();
  }
})(typeof self!=='undefined'?self:this);
