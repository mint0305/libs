package common.libs.jpa.uuid;

import static org.hibernate.generator.EventTypeSets.INSERT_ONLY;

import common.libs.util.StringUtil;
import java.util.EnumSet;
import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.generator.BeforeExecutionGenerator;
import org.hibernate.generator.EventType;

public class JpaUuidGenerator implements BeforeExecutionGenerator {

  @Override
  public Object generate(
      SharedSessionContractImplementor session,
      Object owner,
      Object currentValue,
      EventType eventType) {
    return StringUtil.uuid();
  }

  @Override
  public EnumSet<EventType> getEventTypes() {
    return INSERT_ONLY;
  }
}
