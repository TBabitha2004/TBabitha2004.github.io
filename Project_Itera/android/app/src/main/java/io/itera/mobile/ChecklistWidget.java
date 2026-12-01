package io.itera.mobile;
import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import org.json.*;
public class ChecklistWidget extends AppWidgetProvider {
 static void refresh(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);int[] ids=m.getAppWidgetIds(new ComponentName(c,ChecklistWidget.class));for(int id:ids)update(c,m,id);}
 static void update(Context c,AppWidgetManager m,int id){RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.checklist_widget);StringBuilder text=new StringBuilder();try{JSONArray a=new JSONArray(c.getSharedPreferences("itera_widget",Context.MODE_PRIVATE).getString("items","[]"));for(int i=0;i<Math.min(5,a.length());i++)text.append("☐ ").append(a.getJSONObject(i).optString("title")).append("\n");if(a.length()>5)text.append("+ ").append(a.length()-5).append(" more");}catch(JSONException ignored){}v.setTextViewText(R.id.tasks,text.length()==0?"No pending items":text.toString());PendingIntent p=PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);v.setOnClickPendingIntent(R.id.open,p);v.setOnClickPendingIntent(R.id.tasks,p);m.updateAppWidget(id,v);}
 @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){for(int id:ids)update(c,m,id);}
}
